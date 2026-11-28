/**
 * Page-side layout checks shared by qa/gates.ts (overflow + layout gates) and qa/verify (directions step).
 * Moved verbatim from gates.ts; behaviour and thresholds are unchanged.
 */
import type { Page } from 'playwright';

// ---------------------------------------------------------------- overflow

export async function checkOverflow(page: Page) {
  return page.evaluate(() => {
    const de = document.documentElement;
    const cw = de.clientWidth;
    const sw = Math.max(de.scrollWidth, document.body?.scrollWidth ?? 0);
    const clipped = (el: Element) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ox = getComputedStyle(p).overflowX;
        if (ox !== 'visible') return true;
      }
      return false;
    };
    const offenders: { element: string; right: number; width: number }[] = [];
    for (const el of document.body?.querySelectorAll('*') ?? []) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || (r.right <= cw + 1 && r.left >= -1)) continue;
      if (getComputedStyle(el).position === 'fixed' || clipped(el)) continue;
      // Only report the outermost offender.
      if (offenders.length && el.parentElement && el.parentElement.getBoundingClientRect().right > cw + 1 && !clipped(el.parentElement)) continue;
      offenders.push({
        element: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : ''),
        right: Math.round(r.right),
        width: Math.round(r.width),
      });
      if (offenders.length >= 10) break;
    }
    return { pass: sw <= cw + 1, scrollWidth: sw, clientWidth: cw, offenders };
  });
}

// ---------------------------------------------------------------- layout (gutter + primary CTA)

export async function checkGutter(page: Page, minGutter: number) {
  return page.evaluate((min) => {
    const vw = document.documentElement.clientWidth;
    // Visually-hidden (sr-only) boxes: clipped to nothing or a ≤1px box with hidden overflow. Their text
    // range still measures full width, so without this they count as content touching the edge.
    const srOnly = (p: Element, cs: CSSStyleDeclaration): boolean => {
      if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || /inset\(50%\)/.test(cs.clipPath)) return true;
      const r = p.getBoundingClientRect();
      return r.width <= 1 && r.height <= 1 && cs.overflow !== 'visible';
    };
    const exempt = (el: Element): boolean => {
      if (el.closest('[data-bleed],[aria-hidden="true"],[hidden],[inert]')) return true;
      for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.position === 'fixed' || srOnly(p, cs)) return true;
        if (p !== el && (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || cs.overflowX === 'hidden' || cs.overflowX === 'clip')) return true;
      }
      return false;
    };
    const visible = (el: Element) => {
      const cs = getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05;
    };
    const label = (el: Element) =>
      el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') +
      (el.getAttribute('data-section') ? `[data-section=${el.getAttribute('data-section')}]` : '') +
      (typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : '');
    const offenders: { element: string; left: number; right: number; text?: string }[] = [];
    const seen = new Set<Element>();
    const consider = (el: Element, rect: { left: number; right: number; width: number; height: number }, text?: string) => {
      if (rect.width < 1 || rect.height < 1) return;
      const left = rect.left;
      const right = vw - rect.right;
      if (left >= min && right >= min) return;
      if (seen.has(el) || exempt(el) || !visible(el)) return;
      seen.add(el);
      offenders.push({ element: label(el), left: Math.round(left), right: Math.round(right), ...(text ? { text } : {}) });
    };
    // Text: measure the glyph boxes of each non-empty text node.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walker.nextNode(); n && offenders.length < 15; n = walker.nextNode()) {
      const t = n.textContent?.trim();
      const el = n.parentElement;
      if (!t || !el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) continue;
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      consider(el, r, t.slice(0, 40));
    }
    for (const el of Array.from(document.body.querySelectorAll('img,video,svg,canvas,button,input,select,textarea,iframe'))) {
      if (offenders.length >= 15) break;
      if (el.parentElement?.closest('svg')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 24) continue;
      consider(el, r);
    }
    return { pass: offenders.length === 0, minGutter: min, viewportWidth: vw, offenders };
  }, minGutter);
}

export async function checkPrimaryCta(page: Page, selector: string, configured: boolean) {
  return page.evaluate(
    ([sel, mustExist]) => {
      const vh = window.innerHeight;
      const vw = document.documentElement.clientWidth;
      const all = Array.from(document.querySelectorAll(sel));
      const el = all.find((e) => {
        const cs = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      });
      if (!el) {
        return mustExist
          ? { pass: false, selector: sel, error: `primary CTA "${sel}" not found or not visible` }
          : { pass: true, skipped: true, selector: sel, reason: 'no primary CTA on page' };
      }
      window.scrollTo(0, 0);
      const r = el.getBoundingClientRect();
      const inside = r.top >= 0 && r.bottom <= vh && r.left >= 0 && r.right <= vw;
      return {
        pass: inside,
        selector: sel,
        text: (el.textContent ?? '').trim().slice(0, 40),
        top: Math.round(r.top + window.scrollY),
        bottom: Math.round(r.bottom + window.scrollY),
        viewportHeight: vh,
        ...(inside ? {} : { error: `primary CTA is outside the first screen (bottom ${Math.round(r.bottom)}px > ${vh}px)` }),
      };
    },
    [selector, configured] as const,
  );
}

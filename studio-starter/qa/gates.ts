/**
 * qa/gates.ts — automated pass/fail gates. A failed gate cannot be offset by other gates.
 *
 * Usage:
 *   npm run gates -- [--config qa/gates.config.json] [options]
 *   npm run gates -- --url http://localhost:4000/ --url http://localhost:4000/pricing
 *
 * Options:
 *   --config FILE         JSON config (default qa/gates.config.json when no --url is given)
 *   --url URL             absolute URL (repeatable / comma list); replaces config routes
 *   --routes /a,/b        paths relative to baseUrl; replaces config routes
 *   --base-url URL        overrides config.baseUrl (also env BASE_URL)
 *   --only a,b            run only these gates (axe,contrast,focus-visible,overflow,reduced-motion,layout,lighthouse)
 *   --no-lighthouse       skip Lighthouse
 *   --allow-partial       with skipped gates (--only / --no-lighthouse), let `pass` reflect the gates that ran.
 *                         Without it a partial run always has pass=false (complete=false) and exits 1.
 *   --lh-runs N           Lighthouse runs per URL (default 3); median needs >= ceil(N/2) successful runs
 *   --lh-budget 0..1      minimum median performance score (default 0.7)
 *   --lh-form-factor mobile|desktop   (default mobile)
 *   --primary-cta SEL     selector of the page's primary CTA for the layout gate (default: config
 *                         layout.primaryCta, else `[data-primary-cta]` when present on the page)
 *   --timeout MS          navigation timeout (default 30000)
 *   --out FILE            JSON report path (default qa/output/gates.json)
 *
 * Output: { pass, complete, gates: { <gate>: { pass, skipped?, details } }, meta }.
 * Exit 0 when pass=true, 1 when pass=false, 2 on bad usage.
 *
 * Any target that does not load cleanly (HTTP >= 400, timeout, network error, bot wall) fails every gate.
 *
 * Gates (per target URL; a gate passes only if it passes on every target):
 *   axe             @axe-core/playwright, WCAG 2.x A/AA; fails on serious|critical (color-contrast excluded here).
 *                   Runs after scrolling the page and settling reveal animations.
 *   contrast        axe `color-contrast` (WCAG AA). Violations fail. Nodes axe cannot decide ("incomplete":
 *                   gradients, images, overlap) are resolved by pixel sampling: screenshot the element with and
 *                   without its text, take the background under the glyphs, and require the 10th-percentile
 *                   contrast >= 4.5:1 (3:1 for large text). Unresolvable nodes fail.
 *   focus-visible   Tab through the page. Fails if a page with visible interactive elements has no reachable
 *                   focusable, or a focused element lacks an indicator with >= 3:1 contrast: outline (vs adjacent
 *                   background), box-shadow (vs adjacent background), or border/background change (new vs old).
 *   overflow        documentElement.scrollWidth > clientWidth at each overflow viewport (default 375, 768, 1440).
 *   reduced-motion  with prefers-reduced-motion: reduce — see checkReducedMotion().
 *   layout          (a) side gutter at 375 (layout.gutterViewport): visible text and content boxes (img, video,
 *                   svg, canvas, button, input, select, textarea, iframe ≥ 24px) closer than layout.minGutter
 *                   (default 12px) to the left/right viewport edge fail. Exempt: anything inside [data-bleed]
 *                   (intentional full-bleed), aria-hidden/hidden, fixed layers, horizontally scrolling or
 *                   clipping containers (carousels). (b) primary CTA: when a selector is configured (or the page
 *                   has [data-primary-cta]), its first visible match must sit entirely inside the first viewport
 *                   at 1440 and 375 (layout.ctaViewports). Configured but missing on the page → fail.
 *   lighthouse      performance category, N runs, median >= budget.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright';
import {
  desktopUserAgent,
  gotoAndSettle,
  installEvalShim,
  list,
  loadJson,
  num,
  parseArgs,
  resolveUrl,
  scrollThrough,
  str,
  viewportHeight,
} from './lib/common';

export interface GatesConfig {
  baseUrl?: string;
  routes: string[];
  timeoutMs?: number;
  /** Viewports for axe + contrast (default [1440, 375]). */
  a11yViewports?: number[];
  /** Viewports checked for horizontal overflow (default [375, 768, 1440]). */
  overflowViewports?: number[];
  axe?: { failImpacts?: string[]; tags?: string[]; exclude?: string[] };
  contrast?: { maxSampled?: number };
  focus?: { maxTabs?: number };
  lighthouse?: { runs?: number; budget?: number; routes?: string[]; formFactor?: 'mobile' | 'desktop' };
  layout?: { minGutter?: number; gutterViewport?: number; primaryCta?: string; ctaViewports?: number[] };
}

export const GATE_NAMES = ['axe', 'contrast', 'focus-visible', 'overflow', 'reduced-motion', 'layout', 'lighthouse'] as const;
type GateName = (typeof GATE_NAMES)[number];

interface GateResult {
  pass: boolean;
  skipped?: boolean;
  details: Record<string, unknown>;
}

const ESSENTIAL_MOTION = '[data-motion="essential"], [role="progressbar"], [aria-busy="true"]';

/**
 * Page-side color helpers, installed as an init script so every evaluate can use them.
 * Colors are parsed through a canvas, so any CSS color syntax (rgb, oklch, color()) works.
 */
const COLOR_HELPERS = `
(() => {
  if (globalThis.__gc) return;
  let ctx;
  const toRgba = (c) => {
    if (!c || c === 'transparent') return [0, 0, 0, 0];
    ctx ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000'; ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (top, base) => {
    const a = top[3];
    return [top[0] * a + base[0] * (1 - a), top[1] * a + base[1] * (1 - a), top[2] * a + base[2] * (1 - a), 1];
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /** Opaque background behind el (its own background included when self=true). */
  const effectiveBg = (el, self = true) => {
    const layers = [];
    for (let n = self ? el : el.parentElement; n; n = n.parentElement) {
      const c = toRgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] >= 1) break;
    }
    let base = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };
  globalThis.__gc = { toRgba, over, ratio, effectiveBg };
})();
`;

// ---------------------------------------------------------------- axe + contrast

/** Scroll the whole page so reveal-on-scroll content renders, then finish finite animations. */
async function revealAll(page: Page) {
  await scrollThrough(page);
  await page.waitForTimeout(800);
  await page
    .evaluate(() => {
      for (const a of document.getAnimations()) {
        const t = a.effect?.getComputedTiming();
        if (t && t.iterations !== Infinity && t.duration !== Infinity) a.finish();
      }
    })
    .catch(() => {});
  await page.waitForTimeout(100);
}

interface SampleResult {
  target: string;
  ok: boolean;
  p10?: number;
  median?: number;
  required?: number;
  glyphPixels?: number;
  reason?: string;
}

/** Resolve an axe "incomplete" color-contrast node by sampling pixels under the glyphs. */
async function sampleContrast(page: Page, selector: string): Promise<SampleResult> {
  const handle = await page.$(selector).catch(() => null);
  if (!handle) return { target: selector, ok: false, reason: 'element not found' };
  try {
    const box = await handle.boundingBox();
    if (!box || box.width < 1 || box.height < 1) return { target: selector, ok: false, reason: 'element has no box' };
    const info = await handle.evaluate((el) => {
      const cs = getComputedStyle(el);
      // SVG text is painted with `fill`, not `color`.
      const svg = el instanceof SVGElement;
      const color = svg && cs.fill && !cs.fill.startsWith('url(') && cs.fill !== 'none' ? cs.fill : cs.color;
      return { color, svg, size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight) || 400 };
    });
    const withText = (await handle.screenshot({ animations: 'disabled' })).toString('base64');
    await handle.evaluate((el) => el.setAttribute('data-gate-hide-text', ''));
    const style = await page.addStyleTag({
      content:
        '[data-gate-hide-text],[data-gate-hide-text] *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;transition:none!important;text-decoration-color:transparent!important}' +
        // SVG <text>/<tspan>: hide the glyph paint only (shapes behind the text stay).
        'text[data-gate-hide-text],[data-gate-hide-text] text,[data-gate-hide-text] tspan{fill:transparent!important;stroke:transparent!important}',
    });
    const noText = (await handle.screenshot({ animations: 'disabled' })).toString('base64');
    await style.evaluate((n) => (n as Element).remove());
    await handle.evaluate((el) => el.removeAttribute('data-gate-hide-text'));

    const large = info.size >= 24 || (info.size >= 18.66 && info.weight >= 700);
    const required = large ? 3 : 4.5;
    const stats = await page.evaluate(
      async ({ a, b, color }) => {
        const load = async (src: string) => {
          const img = new Image();
          img.src = `data:image/png;base64,${src}`;
          await img.decode();
          const scale = Math.min(1, 480 / img.width);
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
          const ctx = c.getContext('2d', { willReadFrequently: true })!;
          ctx.drawImage(img, 0, 0, w, h);
          return ctx.getImageData(0, 0, w, h).data;
        };
        const [da, db] = await Promise.all([load(a), load(b)]);
        const gc = (globalThis as unknown as { __gc: { toRgba: (c: string) => number[]; over: (t: number[], b: number[]) => number[]; ratio: (a: number[], b: number[]) => number } }).__gc;
        const text = gc.toRgba(color);
        const ratios: number[] = [];
        const all: number[] = [];
        for (let i = 0; i < da.length && i < db.length; i += 4) {
          const bg = [db[i], db[i + 1], db[i + 2], 1];
          const r = gc.ratio(gc.over(text, bg), bg);
          all.push(r);
          const diff = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
          if (diff > 30) ratios.push(r);
        }
        const use = ratios.length >= 4 ? ratios : all;
        use.sort((x, y) => x - y);
        const at = (q: number) => use[Math.min(use.length - 1, Math.floor(q * use.length))];
        return { p10: at(0.1), median: at(0.5), glyphPixels: ratios.length };
      },
      { a: withText, b: noText, color: info.color },
    );
    const round = (n: number) => Math.round(n * 100) / 100;
    return {
      target: selector,
      ok: stats.p10 >= required,
      p10: round(stats.p10),
      median: round(stats.median),
      required,
      glyphPixels: stats.glyphPixels,
      ...(stats.glyphPixels < 4 ? { reason: 'no glyph pixels found; sampled whole element' } : {}),
    };
  } catch (e) {
    return { target: selector, ok: false, reason: (e as Error).message.split('\n')[0] };
  } finally {
    await handle.dispose();
  }
}

async function runAxe(page: Page, cfg: GatesConfig) {
  const tags = cfg.axe?.tags ?? ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
  const failImpacts = cfg.axe?.failImpacts ?? ['serious', 'critical'];
  const withExclude = (b: AxeBuilder) => (cfg.axe?.exclude ?? []).reduce((acc, sel) => acc.exclude(sel), b);

  const general = await withExclude(new AxeBuilder({ page }).withTags(tags).disableRules(['color-contrast'])).analyze();
  const contrast = await withExclude(new AxeBuilder({ page }).withRules(['color-contrast'])).analyze();

  const summarize = (vs: typeof general.violations) =>
    vs.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      count: v.nodes.length,
      targets: v.nodes.slice(0, 8).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.split('\n').slice(0, 3).join(' ') })),
    }));
  const failing = general.violations.filter((v) => failImpacts.includes(v.impact ?? ''));

  // Resolve "incomplete" contrast nodes by pixel sampling; anything unresolved fails.
  const maxSampled = cfg.contrast?.maxSampled ?? 60;
  const incompleteNodes = contrast.incomplete.flatMap((v) => v.nodes);
  const sampled: SampleResult[] = [];
  for (const n of incompleteNodes.slice(0, maxSampled)) {
    if (n.target.length !== 1 || typeof n.target[0] !== 'string') {
      sampled.push({ target: JSON.stringify(n.target), ok: false, reason: 'node in iframe/shadow DOM; cannot sample' });
      continue;
    }
    sampled.push(await sampleContrast(page, n.target[0] as string));
  }
  const unchecked = Math.max(0, incompleteNodes.length - maxSampled);
  const sampledFailures = sampled.filter((s) => !s.ok);

  return {
    axe: {
      pass: failing.length === 0,
      failing: summarize(failing),
      other: summarize(general.violations.filter((v) => !failImpacts.includes(v.impact ?? ''))),
    },
    contrast: {
      pass: contrast.violations.length === 0 && sampledFailures.length === 0 && unchecked === 0,
      violations: summarize(contrast.violations),
      incomplete: incompleteNodes.length,
      sampledFailures,
      sampledPasses: sampled.filter((s) => s.ok),
      unchecked,
    },
  };
}

// ---------------------------------------------------------------- focus visible

async function checkFocusVisible(page: Page, maxTabs: number) {
  const interactive = await page.evaluate(() => {
    const props = ['outline-style', 'outline-width', 'outline-color', 'box-shadow', 'border-color', 'background-color'];
    const snap = new WeakMap<Element, Record<string, string>>();
    const sel = 'a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable="true"]';
    let visible = 0;
    for (const el of document.querySelectorAll(sel)) {
      const cs = getComputedStyle(el);
      snap.set(el, Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)])));
      const r = el.getBoundingClientRect();
      const disabled = (el as HTMLButtonElement).disabled || el.getAttribute('tabindex') === '-1';
      if (!disabled && r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !el.closest('[inert],[aria-hidden="true"]')) visible++;
    }
    (window as unknown as { __gateSnap: typeof snap }).__gateSnap = snap;
    return visible;
  });
  await page.mouse.move(0, 0);

  const results: { element: string; visible: boolean; indicator: string; ratio: number }[] = [];
  const seen = new Set<string>();
  let first: string | undefined;
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(30);
    const r = await page.evaluate(() => {
      type GC = {
        toRgba: (c: string) => number[];
        over: (t: number[], b: number[]) => number[];
        ratio: (a: number[], b: number[]) => number;
        effectiveBg: (el: Element, self?: boolean) => number[];
      };
      const gc = (globalThis as unknown as { __gc: GC }).__gc;
      let el = document.activeElement as Element | null;
      while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
      if (!el || el === document.body || el === document.documentElement) return null;
      if (el.tagName === 'IFRAME') return { key: 'iframe', element: 'iframe', visible: true, indicator: 'skipped-iframe', ratio: 0 };
      const desc =
        el.tagName.toLowerCase() +
        (el.id ? `#${el.id}` : '') +
        (el.getAttribute('data-testid') ? `[data-testid=${el.getAttribute('data-testid')}]` : '') +
        ` "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40)}"`;
      const cs = getComputedStyle(el);
      const before = (window as unknown as { __gateSnap: WeakMap<Element, Record<string, string>> }).__gateSnap.get(el);
      const found: { kind: string; ratio: number }[] = [];
      const outer = gc.effectiveBg(el, false);
      const inner = gc.effectiveBg(el, true);
      // outline: compare against what it is drawn on (inside the element when offset < 0).
      if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1) {
        const adj = parseFloat(cs.outlineOffset) < 0 ? inner : outer;
        const col = gc.toRgba(cs.outlineColor);
        if (col[3] > 0) found.push({ kind: 'outline', ratio: gc.ratio(gc.over(col, adj), adj) });
      }
      // box-shadow (new or changed): first color in the shadow list vs adjacent background.
      if (cs.boxShadow !== 'none' && (!before || cs.boxShadow !== before['box-shadow'])) {
        const m = cs.boxShadow.match(/(rgba?|hsla?|oklch|oklab|lab|lch|color)\([^)]*\)/);
        const col = m ? gc.toRgba(m[0]) : [0, 0, 0, 0];
        const adj = cs.boxShadow.includes('inset') ? inner : outer;
        if (col[3] > 0) found.push({ kind: 'box-shadow', ratio: gc.ratio(gc.over(col, adj), adj) });
      }
      if (before) {
        if (cs.borderColor !== before['border-color'] && parseFloat(cs.borderTopWidth) >= 1) {
          const a = gc.over(gc.toRgba(cs.borderColor), outer);
          const b = gc.over(gc.toRgba(before['border-color']), outer);
          found.push({ kind: 'border-color', ratio: gc.ratio(a, b) });
        }
        if (cs.backgroundColor !== before['background-color']) {
          const a = gc.over(gc.toRgba(cs.backgroundColor), outer);
          const b = gc.over(gc.toRgba(before['background-color']), outer);
          found.push({ kind: 'background', ratio: gc.ratio(a, b) });
        }
      }
      const best = found.reduce((m, f) => (f.ratio > m.ratio ? f : m), { kind: 'none', ratio: 0 });
      const path: string[] = [];
      for (let n: Element | null = el; n && path.length < 6; n = n.parentElement) path.push(n.tagName + ':' + Array.prototype.indexOf.call(n.parentElement?.children ?? [], n));
      return {
        key: path.join('/'),
        element: desc,
        visible: best.ratio >= 3,
        indicator: found.map((f) => `${f.kind}(${f.ratio.toFixed(2)})`).join('+') || 'none',
        ratio: Math.round(best.ratio * 100) / 100,
      };
    });
    if (!r) continue;
    if (r.key === first) break; // wrapped around
    first ??= r.key;
    if (seen.has(r.key)) continue;
    seen.add(r.key);
    results.push({ element: r.element, visible: r.visible, indicator: r.indicator, ratio: r.ratio });
  }
  const invisible = results.filter((r) => !r.visible);
  const unreachable = results.length === 0 && interactive > 0;
  return {
    pass: invisible.length === 0 && !unreachable,
    interactiveElements: interactive,
    focusables: results.length,
    ...(unreachable ? { error: `${interactive} visible interactive element(s) but none reachable with Tab` } : {}),
    invisible,
    checked: results,
  };
}

// ---------------------------------------------------------------- overflow

async function checkOverflow(page: Page) {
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

async function checkGutter(page: Page, minGutter: number) {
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

async function checkPrimaryCta(page: Page, selector: string, configured: boolean) {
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

// ---------------------------------------------------------------- reduced motion

/**
 * Heuristic (with prefers-reduced-motion: reduce emulated, after load + a full scroll + 500ms):
 *  FAIL  a running animation/transition (document.getAnimations) longer than 10ms on a non-essential element
 *  FAIL  an element whose computed animation-name != none with animation-duration > 10ms (non-essential)
 *  FAIL  JS/rAF motion: an element's computed transform or opacity changes between two samples 300ms apart
 *  FAIL  text left invisible: element with text at opacity < 0.1 (e.g. reveal-on-scroll that never revealed);
 *        ignores aria-hidden/inert/[hidden], visibility:hidden and pointer-events:none (closed menus, tooltips)
 *  WARN  transitions > 10ms on motion properties (transform/translate/scale/rotate/all/position/margin/size)
 *  WARN  autoplaying, non-paused <video>
 * Essential motion is exempt: [data-motion="essential"], [role="progressbar"], [aria-busy="true"] and descendants.
 */
async function checkReducedMotion(page: Page) {
  return page.evaluate(async (essentialSel) => {
    const LIMIT = 10;
    const toMs = (s: string) =>
      Math.max(0, ...s.split(',').map((p) => (p.trim().endsWith('ms') ? parseFloat(p) : parseFloat(p) * 1000) || 0));
    const describe = (el: Element | null) =>
      el ? el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : '') : 'unknown';
    const essential = (el: Element | null) => !!el?.closest(essentialSel);

    const running: { element: string; type: string; name: string; durationMs: number; iterations: number | string }[] = [];
    for (const a of document.getAnimations()) {
      if (a.playState !== 'running') continue;
      const effect = a.effect as KeyframeEffect | null;
      const target = effect?.target ?? null;
      if (essential(target)) continue;
      const t = effect?.getComputedTiming();
      const d = typeof t?.duration === 'number' ? t.duration : 0;
      if (d <= LIMIT) continue;
      running.push({
        element: describe(target),
        type: a.constructor.name,
        name: (a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? '',
        durationMs: Math.round(d),
        iterations: t?.iterations === Infinity ? 'infinite' : t?.iterations ?? 1,
      });
    }

    const declared: { element: string; animation: string; durationMs: number }[] = [];
    const motionTransitions: { element: string; property: string; durationMs: number }[] = [];
    const hidden: string[] = [];
    const all = Array.from(document.querySelectorAll('body *')).slice(0, 6000);
    const motionProp = /^(all|transform|translate|scale|rotate|top|left|right|bottom|inset|margin.*|width|height|offset.*)$/;
    const sample = () => {
      const m = new Map<Element, string>();
      for (const el of all) {
        if (essential(el) || el.closest('video,canvas,svg *')) continue;
        const cs = getComputedStyle(el);
        m.set(el, `${cs.transform}|${cs.translate}|${cs.scale}|${cs.rotate}|${Math.round(parseFloat(cs.opacity) * 100)}`);
      }
      return m;
    };
    const s1 = sample();
    for (const el of all) {
      const cs = getComputedStyle(el);
      if (cs.animationName !== 'none' && !essential(el)) {
        const d = toMs(cs.animationDuration);
        if (d > LIMIT) declared.push({ element: describe(el), animation: cs.animationName, durationMs: Math.round(d) });
      }
      const td = toMs(cs.transitionDuration);
      if (td > LIMIT && !essential(el)) {
        const props = cs.transitionProperty.split(',').map((p) => p.trim()).filter((p) => motionProp.test(p));
        if (props.length) motionTransitions.push({ element: describe(el), property: props.join(','), durationMs: Math.round(td) });
      }
      if (
        parseFloat(cs.opacity) < 0.1 &&
        el.textContent?.trim() &&
        cs.visibility !== 'hidden' &&
        cs.pointerEvents !== 'none' &&
        !el.closest('[aria-hidden="true"],[inert],[hidden]') &&
        el.getBoundingClientRect().height > 0 &&
        !(el.parentElement && hidden.length && parseFloat(getComputedStyle(el.parentElement).opacity) < 0.1)
      )
        hidden.push(describe(el));
    }
    await new Promise((r) => setTimeout(r, 300));
    const s2 = sample();
    const jsMotion: string[] = [];
    for (const [el, v] of s1) if (s2.has(el) && s2.get(el) !== v) jsMotion.push(describe(el));

    const videos = Array.from(document.querySelectorAll('video'))
      .filter((v) => !v.paused && (v.autoplay || v.loop))
      .map((v) => describe(v));

    return {
      pass: running.length === 0 && declared.length === 0 && jsMotion.length === 0 && hidden.length === 0,
      running: running.slice(0, 20),
      declaredAnimations: declared.slice(0, 20),
      jsMotion: jsMotion.slice(0, 20),
      hiddenText: hidden.slice(0, 20),
      warnings: {
        motionTransitions: motionTransitions.slice(0, 20),
        motionTransitionCount: motionTransitions.length,
        autoplayVideos: videos,
      },
    };
  }, ESSENTIAL_MOTION);
}

// ---------------------------------------------------------------- lighthouse

async function precheck(url: string, timeoutMs: number): Promise<string | null> {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
    return res.status >= 400 ? `HTTP ${res.status}` : null;
  } catch (e) {
    return `unreachable: ${(e as Error).message}`;
  }
}

async function runLighthouse(
  urls: string[],
  runs: number,
  budget: number,
  formFactor: 'mobile' | 'desktop',
  navFailures: Map<string, string>,
  timeoutMs: number,
) {
  const { default: lighthouse } = await import('lighthouse');
  const chromeLauncher = await import('chrome-launcher');
  const config =
    formFactor === 'desktop' ? (await import('lighthouse/core/config/desktop-config.js')).default : undefined;
  const minRuns = Math.ceil(runs / 2);
  const details: Record<string, unknown> = {};
  let pass = true;
  for (const url of urls) {
    const navError = navFailures.get(url) ?? (await precheck(url, timeoutMs));
    if (navError) {
      pass = false;
      details[url] = { pass: false, error: `target did not load: ${navError}`, budget, runs, formFactor };
      continue;
    }
    const chrome = await chromeLauncher.launch({
      chromePath: chromium.executablePath(),
      chromeFlags: ['--headless=new', '--no-first-run', '--disable-gpu'],
    });
    const scores: number[] = [];
    const metrics: Record<string, number>[] = [];
    const errors: string[] = [];
    try {
      for (let i = 0; i < runs; i++) {
        try {
          const res = await lighthouse(
            url,
            { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance'] },
            config,
          );
          const lhr = res?.lhr;
          const score = lhr?.categories.performance.score;
          if (lhr?.runtimeError || typeof score !== 'number') {
            errors.push(lhr?.runtimeError?.message ?? 'no performance score');
            continue;
          }
          scores.push(score);
          const a = lhr!.audits;
          metrics.push({
            lcpMs: Math.round(a['largest-contentful-paint']?.numericValue ?? 0),
            fcpMs: Math.round(a['first-contentful-paint']?.numericValue ?? 0),
            tbtMs: Math.round(a['total-blocking-time']?.numericValue ?? 0),
            cls: Number((a['cumulative-layout-shift']?.numericValue ?? 0).toFixed(3)),
          });
        } catch (e) {
          errors.push((e as Error).message.split('\n')[0]);
        }
      }
    } finally {
      await chrome.kill();
    }
    const enough = scores.length >= minRuns;
    const sorted = [...scores].sort((a, b) => a - b);
    const median = enough ? sorted[Math.floor((sorted.length - 1) / 2)] : null;
    const medianRun = median === null ? null : metrics[scores.indexOf(median)];
    const ok = median !== null && median >= budget;
    pass &&= ok;
    details[url] = {
      pass: ok,
      median,
      budget,
      scores,
      runs,
      successfulRuns: scores.length,
      minSuccessfulRuns: minRuns,
      formFactor,
      medianRunMetrics: medianRun,
      errors,
      ...(enough ? {} : { error: `only ${scores.length}/${runs} successful runs (need ${minRuns})` }),
    };
  }
  return { pass, details };
}

// ---------------------------------------------------------------- main

function usage(): never {
  const src = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  console.log(src.slice(0, src.indexOf('*/') + 2));
  process.exit(0);
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.help || args.h) usage();
  const urls = list(args.url);
  const { config: fileCfg, path: cfgPath } = loadJson<GatesConfig>(
    str(args.config),
    urls.length ? undefined : 'qa/gates.config.json',
  );
  const cfg: GatesConfig = { routes: [], ...(fileCfg ?? {}) };
  if (urls.length) cfg.routes = urls;
  if (list(args.routes).length) cfg.routes = list(args.routes);
  if (!cfg.routes.length) {
    console.error('gates: no targets. Pass --url URL, --routes /a,/b or a --config with routes.');
    process.exit(2);
  }
  const baseUrl = str(args['base-url']) ?? process.env.BASE_URL ?? cfg.baseUrl;
  const timeoutMs = num(args.timeout, cfg.timeoutMs ?? 30000);
  let targets: string[];
  try {
    targets = cfg.routes.map((r) => resolveUrl(baseUrl, r));
  } catch (e) {
    console.error(`gates: ${(e as Error).message}`);
    process.exit(2);
  }
  const only = list(args.only);
  const unknown = only.filter((g) => !(GATE_NAMES as readonly string[]).includes(g));
  if (unknown.length) {
    console.error(`gates: unknown gate(s) ${unknown.join(', ')}; known: ${GATE_NAMES.join(', ')}`);
    process.exit(2);
  }
  const allowPartial = args['allow-partial'] === true;
  const enabled = (g: GateName) => (only.length ? only.includes(g) : true) && !(g === 'lighthouse' && args.lighthouse === false);
  const lh = {
    runs: Math.max(1, Math.floor(num(args['lh-runs'], cfg.lighthouse?.runs ?? 3))),
    budget: num(args['lh-budget'], cfg.lighthouse?.budget ?? 0.7),
    formFactor: (str(args['lh-form-factor']) ?? cfg.lighthouse?.formFactor ?? 'mobile') as 'mobile' | 'desktop',
    targets: cfg.lighthouse?.routes?.length && !urls.length && !list(args.routes).length
      ? cfg.lighthouse.routes.map((r) => resolveUrl(baseUrl, r))
      : targets,
  };
  const a11yVps = cfg.a11yViewports ?? [1440, 375];
  const overflowVps = cfg.overflowViewports ?? [375, 768, 1440];
  const ctaSel = str(args['primary-cta']) ?? cfg.layout?.primaryCta;
  const layoutCfg = {
    minGutter: cfg.layout?.minGutter ?? 12,
    gutterViewport: cfg.layout?.gutterViewport ?? 375,
    ctaViewports: cfg.layout?.ctaViewports ?? [1440, 375],
    primaryCta: ctaSel ?? '[data-primary-cta]',
    ctaConfigured: Boolean(ctaSel),
  };
  const outFile = resolve(str(args.out) ?? 'qa/output/gates.json');

  const per: Record<GateName, Record<string, unknown>> = {
    axe: {}, contrast: {}, 'focus-visible': {}, overflow: {}, 'reduced-motion': {}, layout: {}, lighthouse: {},
  };
  const passes: Record<GateName, boolean> = {
    axe: true, contrast: true, 'focus-visible': true, overflow: true, 'reduced-motion': true, layout: true, lighthouse: true,
  };
  const record = (g: GateName, key: string, value: { pass: boolean } & Record<string, unknown>) => {
    per[g][key] = value;
    passes[g] &&= value.pass;
  };
  const navFailures = new Map<string, string>();

  console.log(`gates: ${targets.length} target(s)${cfgPath ? ` [config ${cfgPath}]` : ''}`);
  const browser: Browser = await chromium.launch();
  const ua = desktopUserAgent(browser);
  const withPage = async <T,>(opts: BrowserContextOptions, url: string, fn: (p: Page) => Promise<T>) => {
    const ctx = await browser.newContext({ userAgent: ua, ignoreHTTPSErrors: true, ...opts });
    await installEvalShim(ctx);
    await ctx.addInitScript({ content: COLOR_HELPERS });
    const page = await ctx.newPage();
    try {
      const nav = await gotoAndSettle(page, url, timeoutMs);
      if (nav.status !== 'ok') {
        const why = `navigation ${nav.status}: ${nav.error ?? (nav.httpStatus ? `HTTP ${nav.httpStatus}` : nav.title ?? '')}`;
        navFailures.set(url, why);
        return { pass: false, error: why } as unknown as T;
      }
      return await fn(page);
    } catch (e) {
      return { pass: false, error: (e as Error).message.split('\n')[0] } as unknown as T;
    } finally {
      await ctx.close().catch(() => {});
    }
  };
  const vp = (w: number) => ({ viewport: { width: w, height: viewportHeight(w) } });

  try {
    for (const url of targets) {
      if (enabled('axe') || enabled('contrast')) {
        for (const w of a11yVps) {
          const r = await withPage(vp(w), url, async (p) => {
            await revealAll(p);
            return runAxe(p, cfg);
          });
          const key = `${url} @${w}`;
          if ('error' in r) {
            if (enabled('axe')) record('axe', key, r as never);
            if (enabled('contrast')) record('contrast', key, r as never);
          } else {
            if (enabled('axe')) record('axe', key, r.axe);
            if (enabled('contrast')) record('contrast', key, r.contrast);
          }
        }
      }
      if (enabled('focus-visible')) {
        record('focus-visible', url, await withPage(vp(1440), url, (p) => checkFocusVisible(p, cfg.focus?.maxTabs ?? 60)));
      }
      if (enabled('overflow')) {
        for (const w of overflowVps) record('overflow', `${url} @${w}`, await withPage(vp(w), url, checkOverflow));
      }
      if (enabled('reduced-motion')) {
        record(
          'reduced-motion',
          url,
          await withPage({ ...vp(1440), reducedMotion: 'reduce' }, url, async (p) => {
            await scrollThrough(p);
            await p.waitForTimeout(500);
            return checkReducedMotion(p);
          }),
        );
      }
      if (enabled('layout')) {
        record(
          'layout',
          `${url} gutter @${layoutCfg.gutterViewport}`,
          await withPage(vp(layoutCfg.gutterViewport), url, async (p) => {
            await revealAll(p);
            return checkGutter(p, layoutCfg.minGutter);
          }),
        );
        for (const w of layoutCfg.ctaViewports) {
          record(
            'layout',
            `${url} primary-cta @${w}`,
            await withPage(vp(w), url, (p) => checkPrimaryCta(p, layoutCfg.primaryCta, layoutCfg.ctaConfigured)),
          );
        }
      }
      const summary = GATE_NAMES.filter((g) => g !== 'lighthouse' && enabled(g))
        .map((g) => `${g}:${Object.entries(per[g]).filter(([k]) => k === url || k.startsWith(`${url} `)).every(([, v]) => (v as { pass: boolean }).pass) ? 'ok' : 'FAIL'}`)
        .join(' ');
      console.log(`  ${url}  ${summary}${navFailures.has(url) ? `  (${navFailures.get(url)})` : ''}`);
    }
  } finally {
    await browser.close();
  }

  const lhSkipped = !enabled('lighthouse');
  if (!lhSkipped) {
    console.log(`  lighthouse: ${lh.targets.length} url(s) × ${lh.runs} runs (${lh.formFactor}, budget ${lh.budget})`);
    const r = await runLighthouse(lh.targets, lh.runs, lh.budget, lh.formFactor, navFailures, timeoutMs);
    per.lighthouse = r.details;
    passes.lighthouse = r.pass;
  }

  const gates: Record<string, GateResult> = {};
  for (const g of GATE_NAMES) {
    const skipped = g === 'lighthouse' ? lhSkipped : !enabled(g);
    gates[g] = skipped
      ? { pass: false, skipped: true, details: { reason: g === 'lighthouse' && args.lighthouse === false ? '--no-lighthouse' : '--only' } }
      : { pass: passes[g], details: per[g] };
  }
  const ran = Object.values(gates).filter((g) => !g.skipped);
  const complete = ran.length === GATE_NAMES.length;
  const ranPass = ran.every((g) => g.pass);
  const pass = ranPass && (complete || allowPartial);
  const report = {
    pass,
    complete,
    ...(complete ? {} : { partialAllowed: allowPartial, ranGatesPass: ranPass }),
    gates,
    meta: {
      generatedAt: new Date().toISOString(),
      config: cfgPath ?? null,
      baseUrl: baseUrl ?? null,
      targets,
      navigationFailures: Object.fromEntries(navFailures),
      a11yViewports: a11yVps,
      overflowViewports: overflowVps,
      layout: layoutCfg,
      lighthouse: lhSkipped ? null : { runs: lh.runs, budget: lh.budget, formFactor: lh.formFactor, targets: lh.targets },
    },
  };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(report, null, 2));
  for (const g of GATE_NAMES) {
    const r = gates[g];
    const extra =
      g === 'lighthouse' && !r.skipped
        ? ' ' + Object.entries(per.lighthouse).map(([u, v]) => `${u}=${(v as { median?: number | null }).median ?? 'n/a'}`).join(' ')
        : '';
    console.log(`${r.skipped ? 'SKIP' : r.pass ? 'PASS' : 'FAIL'}  ${g}${extra}`);
  }
  const note = complete ? '' : allowPartial ? ' (partial run, --allow-partial)' : ' (partial run: skipped gates; pass --allow-partial to accept)';
  console.log(`${pass ? 'PASS' : 'FAIL'}  overall${note} → ${outFile}`);
  process.exit(pass ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});

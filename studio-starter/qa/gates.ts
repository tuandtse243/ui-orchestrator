/**
 * qa/gates.ts — automated pass/fail gates. A failed gate cannot be offset by other gates.
 *
 * Usage:
 *   npm run gates -- [--config qa/gates.config.json] [options]
 *   npm run gates -- --url http://localhost:3000/ --url http://localhost:3000/pricing --no-lighthouse
 *
 * Options:
 *   --config FILE         JSON config (default qa/gates.config.json when no --url is given)
 *   --url URL             absolute URL (repeatable / comma list); replaces config routes
 *   --routes /a,/b        paths relative to baseUrl; replaces config routes
 *   --base-url URL        overrides config.baseUrl (also env BASE_URL)
 *   --only a,b            run only these gates (axe,contrast,focus-visible,overflow,reduced-motion,lighthouse)
 *   --no-lighthouse       skip Lighthouse (reported as skipped, does not fail)
 *   --lh-runs N           Lighthouse runs per URL, median is used (default 3)
 *   --lh-budget 0..1      minimum median performance score (default 0.7)
 *   --lh-form-factor mobile|desktop   (default mobile)
 *   --timeout MS          navigation timeout (default 30000)
 *   --out FILE            JSON report path (default qa/output/gates.json)
 *
 * Output: { pass, gates: { <gate>: { pass, skipped?, details } }, meta }. Exit 1 when pass=false.
 *
 * Gates (per target URL; a gate passes only if it passes on every target):
 *   axe             @axe-core/playwright, WCAG 2.x A/AA tags; fails on serious|critical (color-contrast excluded here)
 *   contrast        axe `color-contrast` rule only (WCAG AA); any violation fails; "incomplete" is reported as needsReview
 *   focus-visible   Tab through the page; every focused element must show an outline, or change box-shadow/border/background
 *   overflow        documentElement.scrollWidth > clientWidth at each overflow viewport (default 375, 768, 1440) fails
 *   reduced-motion  with prefers-reduced-motion: reduce — see heuristic in checkReducedMotion()
 *   lighthouse      performance category, N runs, median >= budget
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
  focus?: { maxTabs?: number };
  lighthouse?: { runs?: number; budget?: number; routes?: string[]; formFactor?: 'mobile' | 'desktop' };
}

export const GATE_NAMES = ['axe', 'contrast', 'focus-visible', 'overflow', 'reduced-motion', 'lighthouse'] as const;
type GateName = (typeof GATE_NAMES)[number];

interface GateResult {
  pass: boolean;
  skipped?: boolean;
  details: Record<string, unknown>;
}

const ESSENTIAL_MOTION = '[data-motion="essential"], [role="progressbar"], [aria-busy="true"]';

// ---------------------------------------------------------------- axe + contrast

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
  return {
    axe: {
      pass: failing.length === 0,
      failing: summarize(failing),
      other: summarize(general.violations.filter((v) => !failImpacts.includes(v.impact ?? ''))),
    },
    contrast: {
      pass: contrast.violations.length === 0,
      violations: summarize(contrast.violations),
      needsReview: contrast.incomplete.reduce((n, v) => n + v.nodes.length, 0),
    },
  };
}

// ---------------------------------------------------------------- focus visible

async function checkFocusVisible(page: Page, maxTabs: number) {
  await page.evaluate(() => {
    const props = ['outline-style', 'outline-width', 'outline-color', 'box-shadow', 'border-color', 'background-color'];
    const snap = new WeakMap<Element, Record<string, string>>();
    const sel = 'a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable="true"]';
    for (const el of document.querySelectorAll(sel)) {
      const cs = getComputedStyle(el);
      snap.set(el, Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)])));
    }
    (window as unknown as { __gateSnap: typeof snap }).__gateSnap = snap;
  });
  await page.mouse.move(0, 0);

  const results: { element: string; visible: boolean; indicator: string }[] = [];
  const seen = new Set<string>();
  let first: string | undefined;
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(30);
    const r = await page.evaluate(() => {
      let el = document.activeElement as Element | null;
      while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
      if (!el || el === document.body || el === document.documentElement) return null;
      if (el.tagName === 'IFRAME') return { key: 'iframe', element: 'iframe', visible: true, indicator: 'skipped-iframe' };
      const desc =
        el.tagName.toLowerCase() +
        (el.id ? `#${el.id}` : '') +
        (el.getAttribute('data-testid') ? `[data-testid=${el.getAttribute('data-testid')}]` : '') +
        ` "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40)}"`;
      const cs = getComputedStyle(el);
      const before = (window as unknown as { __gateSnap: WeakMap<Element, Record<string, string>> }).__gateSnap.get(el);
      const transparent = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
      const outline =
        cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1 && !transparent(cs.outlineColor);
      const indicators: string[] = [];
      if (outline) indicators.push('outline');
      if (before) {
        if (cs.boxShadow !== before['box-shadow'] && cs.boxShadow !== 'none') indicators.push('box-shadow');
        if (cs.borderColor !== before['border-color']) indicators.push('border-color');
        if (cs.backgroundColor !== before['background-color']) indicators.push('background');
      } else if (cs.boxShadow !== 'none') indicators.push('box-shadow?');
      const path: string[] = [];
      for (let n: Element | null = el; n && path.length < 6; n = n.parentElement) path.push(n.tagName + ':' + Array.prototype.indexOf.call(n.parentElement?.children ?? [], n));
      return { key: path.join('/'), element: desc, visible: indicators.length > 0, indicator: indicators.join('+') || 'none' };
    });
    if (!r) continue;
    if (r.key === first) break; // wrapped around
    first ??= r.key;
    if (seen.has(r.key)) continue;
    seen.add(r.key);
    results.push({ element: r.element, visible: r.visible, indicator: r.indicator });
  }
  const invisible = results.filter((r) => !r.visible);
  return { pass: invisible.length === 0, focusables: results.length, invisible, checked: results };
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

// ---------------------------------------------------------------- reduced motion

/**
 * Heuristic (with prefers-reduced-motion: reduce emulated, after load + a full scroll):
 *  FAIL  a running animation/transition (document.getAnimations) longer than 10ms on a non-essential element
 *  FAIL  an element whose computed animation-name != none with animation-duration > 10ms (non-essential)
 *  WARN  transitions > 10ms on motion properties (transform/translate/scale/rotate/all/position/margin/size)
 *  WARN  autoplaying, non-paused <video>
 *  WARN  text elements left at opacity < 0.1 (reveal-on-scroll that never revealed)
 * Essential motion is exempt: [data-motion="essential"], [role="progressbar"], [aria-busy="true"] and descendants.
 */
async function checkReducedMotion(page: Page) {
  return page.evaluate((essentialSel) => {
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
    const all = Array.from(document.querySelectorAll('body *')).slice(0, 8000);
    const motionProp = /^(all|transform|translate|scale|rotate|top|left|right|bottom|inset|margin.*|width|height|offset.*)$/;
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
        !el.closest('[aria-hidden="true"]') &&
        el.getBoundingClientRect().height > 0
      )
        hidden.push(describe(el));
    }
    const videos = Array.from(document.querySelectorAll('video'))
      .filter((v) => !v.paused && (v.autoplay || v.loop))
      .map((v) => describe(v));

    return {
      pass: running.length === 0 && declared.length === 0,
      running: running.slice(0, 20),
      declaredAnimations: declared.slice(0, 20),
      warnings: {
        motionTransitions: motionTransitions.slice(0, 20),
        motionTransitionCount: motionTransitions.length,
        autoplayVideos: videos,
        hiddenText: hidden.slice(0, 20),
      },
    };
  }, ESSENTIAL_MOTION);
}

// ---------------------------------------------------------------- lighthouse

async function runLighthouse(urls: string[], runs: number, budget: number, formFactor: 'mobile' | 'desktop') {
  const { default: lighthouse } = await import('lighthouse');
  const chromeLauncher = await import('chrome-launcher');
  const config =
    formFactor === 'desktop' ? (await import('lighthouse/core/config/desktop-config.js')).default : undefined;
  const details: Record<string, unknown> = {};
  let pass = true;
  for (const url of urls) {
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
          if (typeof score !== 'number') {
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
    const sorted = [...scores].sort((a, b) => a - b);
    const median = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : null;
    const medianRun = median === null ? null : metrics[scores.indexOf(median)];
    const ok = median !== null && median >= budget;
    pass &&= ok;
    details[url] = { pass: ok, median, budget, scores, runs, formFactor, medianRunMetrics: medianRun, errors };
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
  const enabled = (g: GateName) => (only.length ? only.includes(g) : true) && !(g === 'lighthouse' && args.lighthouse === false);
  const lh = {
    runs: num(args['lh-runs'], cfg.lighthouse?.runs ?? 3),
    budget: num(args['lh-budget'], cfg.lighthouse?.budget ?? 0.7),
    formFactor: (str(args['lh-form-factor']) ?? cfg.lighthouse?.formFactor ?? 'mobile') as 'mobile' | 'desktop',
    targets: cfg.lighthouse?.routes?.length && !urls.length && !list(args.routes).length
      ? cfg.lighthouse.routes.map((r) => resolveUrl(baseUrl, r))
      : targets,
  };
  const a11yVps = cfg.a11yViewports ?? [1440, 375];
  const overflowVps = cfg.overflowViewports ?? [375, 768, 1440];
  const outFile = resolve(str(args.out) ?? 'qa/output/gates.json');

  const per: Record<GateName, Record<string, unknown>> = {
    axe: {}, contrast: {}, 'focus-visible': {}, overflow: {}, 'reduced-motion': {}, lighthouse: {},
  };
  const passes: Record<GateName, boolean> = {
    axe: true, contrast: true, 'focus-visible': true, overflow: true, 'reduced-motion': true, lighthouse: true,
  };
  const record = (g: GateName, key: string, value: { pass: boolean } & Record<string, unknown>) => {
    per[g][key] = value;
    passes[g] &&= value.pass;
  };

  console.log(`gates: ${targets.length} target(s)${cfgPath ? ` [config ${cfgPath}]` : ''}`);
  const browser: Browser = await chromium.launch();
  const ua = desktopUserAgent(browser);
  const withPage = async <T,>(opts: BrowserContextOptions, url: string, fn: (p: Page) => Promise<T>) => {
    const ctx = await browser.newContext({ userAgent: ua, ignoreHTTPSErrors: true, ...opts });
    await installEvalShim(ctx);
    const page = await ctx.newPage();
    try {
      const nav = await gotoAndSettle(page, url, timeoutMs);
      if (nav.status === 'error' || nav.status === 'timeout' || nav.status === 'blocked')
        return { pass: false, error: `navigation ${nav.status}: ${nav.error ?? nav.title ?? nav.httpStatus ?? ''}` } as unknown as T;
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
          const r = await withPage(vp(w), url, (p) => runAxe(p, cfg));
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
      const summary = GATE_NAMES.filter((g) => g !== 'lighthouse' && enabled(g))
        .map((g) => `${g}:${Object.entries(per[g]).filter(([k]) => k.startsWith(url)).every(([, v]) => (v as { pass: boolean }).pass) ? 'ok' : 'FAIL'}`)
        .join(' ');
      console.log(`  ${url}  ${summary}`);
    }
  } finally {
    await browser.close();
  }

  const lhSkipped = !enabled('lighthouse');
  if (!lhSkipped) {
    console.log(`  lighthouse: ${lh.targets.length} url(s) × ${lh.runs} runs (${lh.formFactor}, budget ${lh.budget})`);
    const r = await runLighthouse(lh.targets, lh.runs, lh.budget, lh.formFactor);
    per.lighthouse = r.details;
    passes.lighthouse = r.pass;
  }

  const gates: Record<string, GateResult> = {};
  for (const g of GATE_NAMES) {
    const skipped = g === 'lighthouse' ? lhSkipped : !enabled(g);
    gates[g] = skipped
      ? { pass: true, skipped: true, details: { reason: g === 'lighthouse' && args.lighthouse === false ? '--no-lighthouse' : '--only' } }
      : { pass: passes[g], details: per[g] };
  }
  const pass = Object.values(gates).every((g) => g.pass);
  const report = {
    pass,
    gates,
    meta: {
      generatedAt: new Date().toISOString(),
      config: cfgPath ?? null,
      baseUrl: baseUrl ?? null,
      targets,
      a11yViewports: a11yVps,
      overflowViewports: overflowVps,
      lighthouse: lhSkipped ? null : { runs: lh.runs, budget: lh.budget, formFactor: lh.formFactor, targets: lh.targets },
    },
  };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(report, null, 2));
  for (const g of GATE_NAMES) {
    const r = gates[g];
    const extra =
      g === 'lighthouse' && !r.skipped
        ? ' ' + Object.entries(per.lighthouse).map(([u, v]) => `${u}=${(v as { median: number | null }).median}`).join(' ')
        : '';
    console.log(`${r.skipped ? 'SKIP' : r.pass ? 'PASS' : 'FAIL'}  ${g}${extra}`);
  }
  console.log(`${pass ? 'PASS' : 'FAIL'}  overall → ${outFile}`);
  process.exit(pass ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});

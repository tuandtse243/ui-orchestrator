/**
 * qa/shoot.ts — systematic screenshots for critique rounds and reference research.
 *
 * Usage (from studio-starter/, or any dir with node_modules available):
 *   npm run shoot -- [--config qa/shoot.config.json] [--iter N | --out DIR] [options]
 *   npm run shoot -- --url https://example.com --url https://other.site/page --out ../research/shots
 *
 * Options:
 *   --config FILE        JSON config (default qa/shoot.config.json when no --url is given)
 *   --url URL            absolute URL to shoot (repeatable / comma list); replaces config routes
 *   --routes /a,/b       paths relative to baseUrl; replaces config routes
 *   --base-url URL       overrides config.baseUrl (also env BASE_URL)
 *   --viewports 1440,768,375
 *   --sections SELECTOR  section selector for every route ("" or --no-sections to skip)
 *   --iter N             write to <qa-dir>/iter-NN; N must be a positive integer. Refuses to write into an
 *                        existing non-empty iter folder unless --force
 *   --qa-dir DIR         parent folder for --iter (default: qa, relative to the cwd)
 *   --force              with --iter: delete and rewrite an existing iter-NN folder
 *   --out DIR            write to DIR (wins over --iter; no overwrite check)
 *   --timeout MS         navigation timeout per page (default 30000)
 *   --concurrency N      parallel pages (default 2)
 *   --hide SELECTORS     comma list hidden before shooting (cookie banners etc.)
 *   --reveal / --no-reveal  analysis mode for third-party pages (default: on for third-party http(s) --url
 *                        targets; off for baseUrl routes, localhost and file:// pages): reduced-motion emulation, slow step-scroll to fire
 *                        scroll reveals, wait for network (capped), close covering popups (Escape, hide fixed
 *                        layers > 40% of the viewport, undo scroll locks), then force still-invisible in-flow
 *                        content visible. Never use it for critique of our own site (it would hide reveal bugs).
 *   --max-height PX      cap full-page shots at PX (default 15000); taller pages are clipped and the job records
 *                        `truncated: true` + `pageHeight`
 *   --viewport-only      shoot only the first viewport instead of the full page (`capture: "viewport"`)
 *   --first-screen       also save viewport.png (first screen) for every route (config `"viewport": true`)
 *   --strict             exit 1 if any job failed, counting `issues` (missing sections, waitFor, interaction or
 *                        screenshot failures) as failures too. Default: record in manifest, exit 0.
 *
 * Output: <out>/<target-slug>/<width>/{full.png, viewport.png, section-<name>.png, <hover|focus>-<name>.png,
 *         capture-<name>.png}
 *         viewport.png: first screen (route or config `"viewport": true`).
 *         capture-<name>.png: viewport-sized shot after `scrollY` px (sticky header, sticky add-to-cart…) and/or
 *         after clicking `click` (open mobile menu, FAQ item, cart drawer); route key `captures`.
 *         A capture or interaction with `viewports: [768, 375]` is skipped at other widths with a manifest warning
 *         (element hidden there). A list with non-numbers, or sharing no width with the shot widths, is an issue.
 *         Duplicate section names get `__2`, `__3` suffixes (e.g. section-hero__2.png).
 *         <out>/manifest.json with per-job status (ok | http-error | blocked | timeout | error | state-missing),
 *         `issues` (count as failures under --strict) and `warnings` (never fail).
 *
 * States: with `states` on a route, the page opened with ?state=<s> must contain [data-state="<s>"].
 * Missing → status `state-missing` for routes on baseUrl (assertState defaults to true for relative paths),
 * only a warning for absolute URLs (assertState defaults to false). Override per route with `assertState`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative, resolve } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import {
  desktopUserAgent,
  dismissOverlays,
  forceReveal,
  gotoAndSettle,
  installEvalShim,
  list,
  loadJson,
  appliesAtViewport,
  viewportListProblems,
  num,
  parseArgs,
  pool,
  resolveUrl,
  scrollThrough,
  slugify,
  str,
  viewportHeight,
  withParam,
  type NavStatus,
} from './lib/common';

export interface Interaction {
  name: string;
  selector: string;
  action: 'hover' | 'focus';
  /** Only shoot at these viewport widths (same semantics as Capture.viewports). */
  viewports?: number[];
  /** px around the element in the clip (default 24) */
  padding?: number;
  /** Scroll the page to this Y first (e.g. hover a sticky bar that only appears after scrolling). */
  scrollY?: number;
}

/** A viewport-sized screenshot after scrolling and/or clicking: saved as capture-<name>.png. */
export interface Capture {
  name: string;
  /** Scroll position before the shot (default 0). */
  scrollY?: number;
  /** Selector to click before the shot (menu toggle, accordion item, add-to-cart). The page is reloaded after. */
  click?: string;
  /** Extra wait after scroll/click in ms (default 400). */
  waitMs?: number;
  /** Only shoot at these viewport widths (e.g. [768, 375] for a menu toggle hidden at 1440). Default: every viewport. */
  viewports?: number[];
}

export interface RouteSpec {
  /** Path relative to baseUrl, or an absolute URL. */
  path?: string;
  url?: string;
  name?: string;
  /** Section selector; false disables section shots for this route. */
  sections?: string | false;
  /** App states to open via ?<stateParam>=<state>. */
  states?: string[];
  stateParam?: string;
  interactions?: Interaction[];
  /** Selector to wait for before shooting. */
  waitFor?: string;
  /** Require [data-state="<state>"] after opening a state (default: true for relative paths, false for URLs). */
  assertState?: boolean;
  /** Also save viewport.png (first screen only). */
  viewport?: boolean;
  /** Extra viewport-sized captures after scrolling / clicking. */
  captures?: Capture[];
}

export interface ShootConfig {
  baseUrl?: string;
  routes: (string | RouteSpec)[];
  viewports?: number[];
  sections?: string | false;
  stateParam?: string;
  timeoutMs?: number;
  settleMs?: number;
  concurrency?: number;
  scrollToBottom?: boolean;
  /** 'disabled' freezes CSS animations for stable shots (default). */
  animations?: 'disabled' | 'allow';
  hide?: string[];
  userAgent?: string;
  maxSections?: number;
  /** Reveal mode for third-party pages (see --reveal). Default: true for http(s) absolute URLs. */
  reveal?: boolean;
  /** Full-page height cap in px (default 15000). */
  maxFullPageHeight?: number;
  /** Shoot only the first viewport. */
  viewportOnly?: boolean;
  /** Save viewport.png (first screen) for every route. */
  viewport?: boolean;
}

interface Job {
  slug: string;
  url: string;
  state?: string;
  viewport: number;
  /** Every width of this run (to validate per-capture `viewports`). */
  allViewports: number[];
  spec: RouteSpec;
  assertState: boolean;
  reveal: boolean;
}

type ShotStatus = NavStatus | 'state-missing';

interface ShotResult {
  target: string;
  url: string;
  state?: string;
  viewport: number;
  status: ShotStatus;
  httpStatus?: number;
  title?: string;
  error?: string;
  files: string[];
  sectionsFound: number;
  /** Document height when shot; `truncated` when the full-page shot was clipped at maxFullPageHeight. */
  pageHeight?: number;
  truncated?: boolean;
  capture?: 'full' | 'viewport';
  /** Reveal mode: number of hidden in-flow elements forced visible. */
  revealed?: number;
  loadTimedOut?: boolean;
  /** Problems with requested shots; failures under --strict. */
  issues: string[];
  /** Informational only. */
  warnings: string[];
}

/** Unique name: base, base__2, base__3 … (never collides with an existing name). */
function uniqueName(base: string, used: Set<string>): string {
  let name = base;
  for (let n = 2; used.has(name); n++) name = `${base}__${n}`;
  used.add(name);
  return name;
}

function usage(): never {
  const src = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  console.log(src.slice(0, src.indexOf('*/') + 2));
  process.exit(0);
}

async function shootJob(browser: Browser, job: Job, cfg: Required<Pick<ShootConfig, 'timeoutMs' | 'settleMs' | 'scrollToBottom' | 'animations' | 'maxSections' | 'maxFullPageHeight'>> & ShootConfig, outDir: string): Promise<ShotResult> {
  const dir = join(outDir, job.slug, String(job.viewport));
  mkdirSync(dir, { recursive: true });
  const result: ShotResult = {
    target: job.slug,
    url: job.url,
    state: job.state,
    viewport: job.viewport,
    status: 'ok',
    files: [],
    sectionsFound: 0,
    issues: [],
    warnings: [],
  };
  const context = await browser.newContext({
    viewport: { width: job.viewport, height: viewportHeight(job.viewport) },
    deviceScaleFactor: 1,
    userAgent: cfg.userAgent ?? desktopUserAgent(browser),
    ignoreHTTPSErrors: true,
    ...(job.reveal ? { reducedMotion: 'reduce' as const } : {}),
  });
  await installEvalShim(context);
  const page = await context.newPage();
  const save = async (name: string, fn: (path: string) => Promise<unknown>) => {
    const path = join(dir, `${name}.png`);
    try {
      await fn(path);
      result.files.push(relative(outDir, path));
    } catch (e) {
      result.issues.push(`${name}: ${(e as Error).message.split('\n')[0]}`);
    }
  };

  try {
    if (job.viewport === job.allViewports[0]) {
      // Validate once per target (first viewport): a viewports list that can never match is a config error.
      for (const c of job.spec.captures ?? []) result.issues.push(...viewportListProblems(`capture ${c.name}`, c, job.allViewports));
      for (const it of job.spec.interactions ?? []) result.issues.push(...viewportListProblems(`${it.action}-${it.name}`, it, job.allViewports));
    }
    const nav = await gotoAndSettle(page, job.url, cfg.timeoutMs, cfg.settleMs);
    Object.assign(result, nav);
    if (nav.status === 'error') return result; // nothing rendered (DNS, refused, ...)

    if (job.spec.waitFor) {
      await page.waitForSelector(job.spec.waitFor, { timeout: cfg.timeoutMs }).catch(() => {
        result.issues.push(`waitFor "${job.spec.waitFor}" not found`);
      });
    }
    if (job.state && result.status === 'ok') {
      const sel = `[data-state="${job.state.replace(/"/g, '\\"')}"]`;
      const found = await page.locator(sel).count().catch(() => 0);
      if (!found) {
        const msg = `state "${job.state}" not rendered: no ${sel} on page`;
        if (job.assertState) {
          result.status = 'state-missing';
          result.error = msg;
        } else result.warnings.push(`${msg} (app may not emit data-state)`);
      }
    }
    if (cfg.hide?.length) {
      // Never hide the document itself: broad patterns like [class*=cookie] also match
      // <body class="cookie-consent-…"> and would blank the whole shot.
      const sel = cfg.hide.map((h) => `:is(${h}):not(html):not(body):not(main)`).join(',');
      await page.addStyleTag({ content: `${sel}{display:none !important}` }).catch(() => {});
    }
    if (nav.loadTimedOut) result.warnings.push('load event did not fire within the cap; shot after DOMContentLoaded');
    if (job.reveal) {
      await scrollThrough(page, cfg.maxFullPageHeight * 2, 250);
      await page.waitForLoadState('networkidle', { timeout: Math.min(4000, cfg.timeoutMs) }).catch(() => {});
      const overlays = await dismissOverlays(page);
      if (overlays) result.warnings.push(`reveal mode: ${overlays} covering popup/overlay layer(s) hidden`);
      result.revealed = await forceReveal(page);
      if (result.revealed) result.warnings.push(`reveal mode: ${result.revealed} hidden in-flow elements forced visible`);
      await page.waitForTimeout(300);
    } else if (cfg.scrollToBottom) await scrollThrough(page);

    const shotOpts = { animations: cfg.animations, timeout: cfg.timeoutMs } as const;
    result.pageHeight = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => undefined);
    if (cfg.viewportOnly) {
      result.capture = 'viewport';
      await save('full', (path) => page.screenshot({ ...shotOpts, path, fullPage: false }));
    } else if (result.pageHeight && result.pageHeight > cfg.maxFullPageHeight) {
      result.capture = 'full';
      result.truncated = true;
      result.warnings.push(`page is ${result.pageHeight}px tall; full-page shot clipped at ${cfg.maxFullPageHeight}px`);
      const clip = { x: 0, y: 0, width: job.viewport, height: cfg.maxFullPageHeight };
      await save('full', (path) => page.screenshot({ ...shotOpts, path, fullPage: true, clip }));
    } else {
      result.capture = 'full';
      await save('full', (path) => page.screenshot({ ...shotOpts, path, fullPage: true }));
    }

    const sectionSel = job.spec.sections ?? cfg.sections;
    if (sectionSel) {
      const handles = await page.$$(sectionSel);
      result.sectionsFound = handles.length;
      if (!handles.length) result.issues.push(`no sections match "${sectionSel}"`);
      if (handles.length > cfg.maxSections) result.warnings.push(`${handles.length} sections, only first ${cfg.maxSections} shot`);
      const used = new Set<string>();
      for (const [i, h] of handles.slice(0, cfg.maxSections).entries()) {
        const box = await h.boundingBox().catch(() => null);
        if (!box || box.width < 2 || box.height < 2) {
          result.warnings.push(`section #${i + 1} has no visible box; skipped`);
          continue;
        }
        const raw =
          (await h.getAttribute('data-section').catch(() => null)) ||
          (await h.getAttribute('id').catch(() => null)) ||
          String(i + 1).padStart(2, '0');
        const name = uniqueName(slugify(raw), used);
        await save(`section-${name}`, (path) => h.screenshot({ ...shotOpts, path }));
      }
    }

    const scrollToY = async (y: number, wait: number) => {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y).catch(() => {});
      await page.waitForTimeout(wait);
    };
    if (job.spec.viewport ?? cfg.viewport) {
      await scrollToY(0, 300);
      await save('viewport', (path) => page.screenshot({ ...shotOpts, path, fullPage: false }));
    }

    for (const it of job.spec.interactions ?? []) {
      if (!appliesAtViewport(it, job.viewport)) {
        result.warnings.push(`${it.action}-${it.name} skipped at ${job.viewport} (viewports: ${JSON.stringify(it.viewports)})`);
        continue;
      }
      if (it.scrollY !== undefined) await scrollToY(it.scrollY, 400);
      await shootInteraction(page, it, async (name, clip) =>
        save(name, (path) => page.screenshot({ ...shotOpts, path, clip })),
      ).catch((e) => result.issues.push(`${it.action}-${it.name}: ${(e as Error).message.split('\n')[0]}`));
    }

    const usedCaptures = new Set<string>();
    for (const c of job.spec.captures ?? []) {
      const name = `capture-${uniqueName(slugify(c.name), usedCaptures)}`; // reserve the name even when skipped, so names match across widths
      if (!appliesAtViewport(c, job.viewport)) {
        result.warnings.push(`${name} skipped at ${job.viewport} (viewports: ${JSON.stringify(c.viewports)})`);
        continue;
      }
      try {
        await scrollToY(c.scrollY ?? 0, c.click ? 200 : (c.waitMs ?? 400));
        if (c.click) {
          await page.locator(c.click).first().click({ timeout: 5000 });
          await page.waitForTimeout(c.waitMs ?? 400);
        }
        await save(name, (path) => page.screenshot({ ...shotOpts, path, fullPage: false }));
      } catch (e) {
        result.issues.push(`${name}: ${(e as Error).message.split('\n')[0]}`);
      }
      if (c.click) {
        // Reset state opened by the click before the next capture.
        await gotoAndSettle(page, job.url, cfg.timeoutMs, cfg.settleMs);
        if (cfg.hide?.length) {
          const sel = cfg.hide.map((h) => `:is(${h}):not(html):not(body):not(main)`).join(',');
          await page.addStyleTag({ content: `${sel}{display:none !important}` }).catch(() => {});
        }
      }
    }
  } finally {
    await context.close().catch(() => {});
  }
  return result;
}

async function shootInteraction(
  page: Page,
  it: Interaction,
  save: (name: string, clip: { x: number; y: number; width: number; height: number }) => Promise<void>,
) {
  const loc = page.locator(it.selector).first();
  await loc.scrollIntoViewIfNeeded({ timeout: 5000 });
  if (it.action === 'hover') {
    await loc.hover({ timeout: 5000 });
  } else {
    // Focus via keyboard so :focus-visible applies (programmatic focus may not show the ring).
    await loc.focus({ timeout: 5000 });
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const same = await loc.evaluate((el) => el === document.activeElement);
    if (!same) await loc.focus();
  }
  await page.waitForTimeout(350);
  const box = await loc.boundingBox();
  if (!box) throw new Error('element has no box');
  const vp = page.viewportSize()!;
  const pad = it.padding ?? 24;
  const x = Math.max(0, box.x - pad);
  const y = Math.max(0, box.y - pad);
  const clip = {
    x,
    y,
    width: Math.max(1, Math.min(vp.width, box.x + box.width + pad) - x),
    height: Math.max(1, Math.min(vp.height, box.y + box.height + pad) - y),
  };
  await save(`${it.action}-${slugify(it.name)}`, clip);
  await page.mouse.move(0, 0);
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.help || args.h) usage();

  const urls = list(args.url);
  const { config: fileCfg, path: cfgPath } = loadJson<ShootConfig>(
    str(args.config),
    urls.length ? undefined : 'qa/shoot.config.json',
  );
  const cfg: ShootConfig = { routes: [], ...(fileCfg ?? {}) };
  if (urls.length) cfg.routes = urls;
  const routes = list(args.routes);
  if (routes.length) cfg.routes = routes;
  if (!cfg.routes.length) {
    console.error('shoot: nothing to shoot. Pass --url URL, --routes /a,/b or a --config with routes.');
    process.exit(2);
  }
  const baseUrl = str(args['base-url']) ?? process.env.BASE_URL ?? cfg.baseUrl;
  const viewports = list(args.viewports).map(Number).filter(Boolean);
  const vps = viewports.length ? viewports : cfg.viewports ?? [1440, 768, 375];
  if (args.sections === false) cfg.sections = false;
  else if (typeof args.sections === 'string') cfg.sections = args.sections || false;
  const hide = list(args.hide);
  if (hide.length) cfg.hide = [...(cfg.hide ?? []), ...hide];

  const full = {
    ...cfg,
    timeoutMs: num(args.timeout, cfg.timeoutMs ?? 30000),
    settleMs: cfg.settleMs ?? 400,
    scrollToBottom: cfg.scrollToBottom ?? true,
    animations: cfg.animations ?? 'disabled',
    maxSections: cfg.maxSections ?? 30,
    maxFullPageHeight: num(args['max-height'], cfg.maxFullPageHeight ?? 15000),
    viewportOnly: args['viewport-only'] === true || cfg.viewportOnly === true,
    viewport: args['first-screen'] === true || cfg.viewport === true,
  } as const;
  const concurrency = num(args.concurrency, cfg.concurrency ?? 2);

  // Accept zero-padded values ("01") as the skills write NN; normalise to the integer.
  const iterRaw = str(args.iter);
  if (args.iter !== undefined && !(iterRaw && /^\d+$/.test(iterRaw) && Number(iterRaw) >= 1)) {
    console.error(`shoot: --iter must be a positive integer (got "${iterRaw ?? args.iter}")`);
    process.exit(2);
  }
  const iter = iterRaw === undefined ? undefined : String(Number(iterRaw));
  const outDir = resolve(
    str(args.out) ??
      (iter
        ? join(str(args['qa-dir']) ?? 'qa', `iter-${iter.padStart(2, '0')}`)
        : join('qa', 'output', `shoot-${new Date().toISOString().replace(/[:.]/g, '-')}`)),
  );
  if (iter && !str(args.out) && existsSync(outDir) && readdirSync(outDir).length && !args.force) {
    console.error(`shoot: ${outDir} already exists; earlier rounds are kept. Use the next --iter, or --force to overwrite.`);
    process.exit(2);
  }
  if (iter && !str(args.out) && args.force) rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  // Expand routes × states × viewports into jobs.
  const jobs: Job[] = [];
  const usedSlugs = new Set<string>();
  for (const r of cfg.routes) {
    const spec: RouteSpec = typeof r === 'string' ? { path: r } : r;
    const target = spec.url ?? spec.path ?? '/';
    let url: string;
    try {
      url = resolveUrl(baseUrl, target);
    } catch (e) {
      console.error(`shoot: ${(e as Error).message}`);
      process.exit(2);
    }
    const absolute = Boolean(spec.url) || /^(https?|file):/i.test(target);
    const base = uniqueName(slugify(spec.name ?? (absolute ? url : target === '/' ? 'home' : target)), usedSlugs);
    const assertState = spec.assertState ?? !absolute;
    // Reveal mode by default only for third-party http(s) pages, never for localhost (our own site) or file://.
    const thirdParty = absolute && /^https?:/i.test(url) && !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(url);
    const reveal = typeof args.reveal === 'boolean' ? args.reveal : (cfg.reveal ?? thirdParty);
    const states = spec.states?.length ? spec.states : [undefined];
    for (const state of states) {
      const sUrl = state ? withParam(url, spec.stateParam ?? cfg.stateParam ?? 'state', state) : url;
      const slug = state ? `${base}--${slugify(state)}` : base;
      for (const viewport of vps) jobs.push({ slug, url: sUrl, state, viewport, allViewports: vps, spec, assertState, reveal });
    }
  }

  console.log(`shoot: ${jobs.length} page shots (${vps.join('/')}) → ${outDir}${cfgPath ? ` [config ${cfgPath}]` : ''}`);
  const browser = await chromium.launch(process.env.STUDIO_QA_CHANNEL ? { channel: process.env.STUDIO_QA_CHANNEL } : undefined);
  const started = Date.now();
  let results: ShotResult[];
  try {
    results = await pool(jobs, concurrency, async (job) => {
      try {
        const r = await shootJob(browser, job, full, outDir);
        const mark = r.status === 'ok' ? (r.issues.length ? 'ok*' : 'ok ') : r.status.toUpperCase();
        const extra = [r.error, ...r.issues].filter(Boolean).join('; ');
        console.log(`  ${mark} ${job.slug} @${job.viewport}: ${r.files.length} files${extra ? ` (${extra})` : ''}`);
        return r;
      } catch (e) {
        return {
          target: job.slug, url: job.url, state: job.state, viewport: job.viewport,
          status: 'error' as const, error: (e as Error).message.split('\n')[0], files: [], sectionsFound: 0, issues: [], warnings: [],
        };
      }
    });
  } finally {
    await browser.close();
  }

  const strict = args.strict === true;
  const failures = results.filter((r) => r.status !== 'ok' || (strict && r.issues.length));
  const issues = results.reduce((n, r) => n + r.issues.length, 0);
  const files = results.reduce((n, r) => n + r.files.length, 0);
  const manifest = {
    generatedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    outDir,
    config: cfgPath ?? null,
    baseUrl: baseUrl ?? null,
    viewports: vps,
    strict,
    summary: { jobs: results.length, files, failures: failures.length, issues, byStatus: countBy(results.map((r) => r.status)) },
    results,
  };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`shoot: ${files} files, ${failures.length} failed jobs, ${issues} issues → ${join(outDir, 'manifest.json')}`);
  if (failures.length && strict) process.exit(1);
}

function countBy(xs: string[]) {
  return xs.reduce<Record<string, number>>((m, x) => ((m[x] = (m[x] ?? 0) + 1), m), {});
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

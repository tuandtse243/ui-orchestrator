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
 *   --iter N             write to <qa-dir>/iter-NN (qa-dir default: qa)
 *   --out DIR            write to DIR (wins over --iter)
 *   --timeout MS         navigation timeout per page (default 30000)
 *   --concurrency N      parallel pages (default 2)
 *   --hide SELECTORS     comma list hidden before shooting (cookie banners etc.)
 *   --strict             exit 1 if any target failed (default: record in manifest, exit 0)
 *
 * Output: <out>/<target-slug>/<width>/{full.png, section-<name>.png, <hover|focus>-<name>.png}
 *         <out>/manifest.json with per-target status (ok | http-error | blocked | timeout | error).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative, resolve } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import {
  desktopUserAgent,
  gotoAndSettle,
  installEvalShim,
  list,
  loadJson,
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
  /** px around the element in the clip (default 24) */
  padding?: number;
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
}

interface Job {
  slug: string;
  url: string;
  state?: string;
  viewport: number;
  spec: RouteSpec;
}

interface ShotResult {
  target: string;
  url: string;
  state?: string;
  viewport: number;
  status: NavStatus;
  httpStatus?: number;
  title?: string;
  error?: string;
  files: string[];
  sectionsFound: number;
  warnings: string[];
}

function usage(): never {
  const src = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  console.log(src.slice(0, src.indexOf('*/') + 2));
  process.exit(0);
}

async function shootJob(browser: Browser, job: Job, cfg: Required<Pick<ShootConfig, 'timeoutMs' | 'settleMs' | 'scrollToBottom' | 'animations' | 'maxSections'>> & ShootConfig, outDir: string): Promise<ShotResult> {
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
    warnings: [],
  };
  const context = await browser.newContext({
    viewport: { width: job.viewport, height: viewportHeight(job.viewport) },
    deviceScaleFactor: 1,
    userAgent: cfg.userAgent ?? desktopUserAgent(browser),
    ignoreHTTPSErrors: true,
  });
  await installEvalShim(context);
  const page = await context.newPage();
  const save = async (name: string, fn: (path: string) => Promise<unknown>) => {
    const path = join(dir, `${name}.png`);
    try {
      await fn(path);
      result.files.push(relative(outDir, path));
    } catch (e) {
      result.warnings.push(`${name}: ${(e as Error).message.split('\n')[0]}`);
    }
  };

  try {
    const nav = await gotoAndSettle(page, job.url, cfg.timeoutMs, cfg.settleMs);
    Object.assign(result, nav);
    if (nav.status === 'error') return result; // nothing rendered (DNS, refused, ...)

    if (job.spec.waitFor) {
      await page.waitForSelector(job.spec.waitFor, { timeout: cfg.timeoutMs }).catch(() => {
        result.warnings.push(`waitFor "${job.spec.waitFor}" not found`);
      });
    }
    if (cfg.hide?.length) {
      await page.addStyleTag({ content: `${cfg.hide.join(',')}{display:none !important}` }).catch(() => {});
    }
    if (cfg.scrollToBottom) await scrollThrough(page);

    const shotOpts = { animations: cfg.animations, timeout: cfg.timeoutMs } as const;
    await save('full', (path) => page.screenshot({ ...shotOpts, path, fullPage: true }));

    const sectionSel = job.spec.sections ?? cfg.sections;
    if (sectionSel) {
      const handles = await page.$$(sectionSel);
      result.sectionsFound = handles.length;
      const used = new Map<string, number>();
      for (const [i, h] of handles.slice(0, cfg.maxSections).entries()) {
        const box = await h.boundingBox().catch(() => null);
        if (!box || box.width < 2 || box.height < 2) continue;
        const raw =
          (await h.getAttribute('data-section').catch(() => null)) ||
          (await h.getAttribute('id').catch(() => null)) ||
          String(i + 1).padStart(2, '0');
        let name = slugify(raw);
        const n = used.get(name) ?? 0;
        used.set(name, n + 1);
        if (n) name = `${name}-${n + 1}`;
        await save(`section-${name}`, (path) => h.screenshot({ ...shotOpts, path }));
      }
    }

    for (const it of job.spec.interactions ?? []) {
      await shootInteraction(page, it, async (name, clip) =>
        save(name, (path) => page.screenshot({ ...shotOpts, path, clip })),
      ).catch((e) => result.warnings.push(`${it.action}-${it.name}: ${(e as Error).message.split('\n')[0]}`));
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
  } as const;
  const concurrency = num(args.concurrency, cfg.concurrency ?? 2);

  const iter = str(args.iter);
  const outDir = resolve(
    str(args.out) ??
      (iter
        ? join(str(args['qa-dir']) ?? 'qa', `iter-${String(Number(iter)).padStart(2, '0')}`)
        : join('qa', 'output', `shoot-${new Date().toISOString().replace(/[:.]/g, '-')}`)),
  );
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
    let base = slugify(spec.name ?? (spec.url || /^https?:/.test(target) ? url : target === '/' ? 'home' : target));
    while (usedSlugs.has(base)) base = `${base}-x`;
    usedSlugs.add(base);
    const states = spec.states?.length ? spec.states : [undefined];
    for (const state of states) {
      const sUrl = state ? withParam(url, spec.stateParam ?? cfg.stateParam ?? 'state', state) : url;
      const slug = state ? `${base}--${slugify(state)}` : base;
      for (const viewport of vps) jobs.push({ slug, url: sUrl, state, viewport, spec });
    }
  }

  console.log(`shoot: ${jobs.length} page shots (${vps.join('/')}) → ${outDir}${cfgPath ? ` [config ${cfgPath}]` : ''}`);
  const browser = await chromium.launch();
  const started = Date.now();
  let results: ShotResult[];
  try {
    results = await pool(jobs, concurrency, async (job) => {
      try {
        const r = await shootJob(browser, job, full, outDir);
        const mark = r.status === 'ok' ? 'ok ' : r.status.toUpperCase();
        console.log(`  ${mark} ${job.slug} @${job.viewport}: ${r.files.length} files${r.error ? ` (${r.error})` : ''}`);
        return r;
      } catch (e) {
        return {
          target: job.slug, url: job.url, state: job.state, viewport: job.viewport,
          status: 'error' as const, error: (e as Error).message.split('\n')[0], files: [], sectionsFound: 0, warnings: [],
        };
      }
    });
  } finally {
    await browser.close();
  }

  const failures = results.filter((r) => r.status !== 'ok');
  const files = results.reduce((n, r) => n + r.files.length, 0);
  const manifest = {
    generatedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    outDir,
    config: cfgPath ?? null,
    baseUrl: baseUrl ?? null,
    viewports: vps,
    summary: { jobs: results.length, files, failures: failures.length, byStatus: countBy(results.map((r) => r.status)) },
    results,
  };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`shoot: ${files} files, ${failures.length} failed jobs → ${join(outDir, 'manifest.json')}`);
  if (failures.length && args.strict) process.exit(1);
}

function countBy(xs: string[]) {
  return xs.reduce<Record<string, number>>((m, x) => ((m[x] = (m[x] ?? 0) + 1), m), {});
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

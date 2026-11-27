/** Shared helpers for qa/shoot.ts and qa/gates.ts. */
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { Browser, BrowserContext, Page } from 'playwright';

export type Args = Record<string, string | boolean | string[]>;

/** Minimal flag parser: --k v, --k=v, --flag, --no-flag. Repeated flags become arrays. */
export function parseArgs(argv: string[]): Args {
  const out: Args = {};
  const put = (k: string, v: string | boolean) => {
    const prev = out[k];
    if (prev === undefined || typeof v === 'boolean') out[k] = v;
    else out[k] = Array.isArray(prev) ? [...prev, v as string] : [String(prev), v as string];
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) {
      put('_', a);
      continue;
    }
    const eq = a.indexOf('=');
    if (eq > -1) put(a.slice(2, eq), a.slice(eq + 1));
    else if (a.startsWith('--no-')) put(a.slice(5), false);
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) put(a.slice(2), argv[++i]);
    else put(a.slice(2), true);
  }
  return out;
}

export const list = (v: Args[string] | undefined): string[] =>
  v === undefined || typeof v === 'boolean'
    ? []
    : (Array.isArray(v) ? v : [v]).flatMap((s) => s.split(',')).map((s) => s.trim()).filter(Boolean);

export const str = (v: Args[string] | undefined): string | undefined =>
  typeof v === 'string' ? v : Array.isArray(v) ? v[v.length - 1] : undefined;

export const num = (v: Args[string] | undefined, fallback: number): number => {
  const s = str(v);
  const n = s === undefined ? NaN : Number(s);
  return Number.isFinite(n) ? n : fallback;
};

export function loadJson<T>(path: string | undefined, fallbackPath?: string): { config: T | undefined; path?: string } {
  const p = path ?? (fallbackPath && existsSync(fallbackPath) ? fallbackPath : undefined);
  if (!p) return { config: undefined };
  return { config: JSON.parse(readFileSync(p, 'utf8')) as T, path: p };
}

/** http(s) URLs, and file:// URLs for local self-contained pages (e.g. direction HTML files). */
export const isAbsoluteUrl = (s: string) => /^(https?|file):\/\//i.test(s);

/** `file:///a b/x.html` (raw, unencoded) → a valid file URL; already-encoded URLs are kept. */
export function normalizeFileUrl(u: string): string {
  if (!/^file:\/\//i.test(u)) return u;
  let path = u.replace(/^file:\/\//i, '');
  try {
    path = decodeURIComponent(path);
  } catch {
    /* keep raw */
  }
  return pathToFileURL(path).href;
}

export function resolveUrl(baseUrl: string | undefined, pathOrUrl: string): string {
  if (isAbsoluteUrl(pathOrUrl)) return normalizeFileUrl(pathOrUrl);
  if (!baseUrl) throw new Error(`relative route "${pathOrUrl}" needs a baseUrl (--base-url or config.baseUrl)`);
  return new URL(pathOrUrl, baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`).toString();
}

export function withParam(url: string, key: string, value: string): string {
  const u = new URL(url);
  u.searchParams.set(key, value);
  return u.toString();
}

export function slugify(s: string): string {
  return (
    // file:///…/directions/a/index.html → "a-index.html" (last two path segments)
    s
      .replace(/^file:\/\/.*?([^/]+\/[^/]+)$/i, '$1')
      .replace(/^https?:\/\//i, '')
      .replace(/[?#=&/\\:]+/g, '-')
      .replace(/[^a-zA-Z0-9._-]+/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'root'
  );
}

/** A non-headless-looking UA: many sites block "HeadlessChrome". */
export function desktopUserAgent(browser: Browser): string {
  return `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${browser.version()} Safari/537.36`;
}

/** Coerce a `viewports` list from JSON ("375" → 375). Returns the numbers and any entries that are not valid widths. */
export function parseViewportList(v: unknown): { widths: number[]; invalid: unknown[] } {
  const raw = Array.isArray(v) ? v : v === undefined || v === null ? [] : [v];
  const widths: number[] = [];
  const invalid: unknown[] = [];
  for (const x of raw) {
    const n = typeof x === 'string' && x.trim() === '' ? NaN : Number(x);
    if (Number.isFinite(n) && n > 0) widths.push(n);
    else invalid.push(x);
  }
  return { widths, invalid };
}

/** A capture or interaction with a `viewports` list applies only at those widths (e.g. a menu toggle hidden on desktop). */
export const appliesAtViewport = (spec: { viewports?: unknown }, width: number): boolean => {
  if (spec.viewports === undefined || spec.viewports === null) return true;
  const { widths } = parseViewportList(spec.viewports);
  return widths.includes(width); // a present-but-unusable list never silently applies everywhere
};

/** Problems with a `viewports` list against the widths actually shot (empty = fine). */
export function viewportListProblems(label: string, spec: { viewports?: unknown }, shot: number[]): string[] {
  if (spec.viewports === undefined || spec.viewports === null) return [];
  const { widths, invalid } = parseViewportList(spec.viewports);
  const out: string[] = [];
  if (invalid.length) out.push(`${label}: viewports has non-numeric entries ${JSON.stringify(invalid)}`);
  if (!widths.some((w) => shot.includes(w))) {
    out.push(`${label}: viewports ${JSON.stringify(spec.viewports)} share no width with the shot widths [${shot.join(', ')}]; it is never taken`);
  }
  return out;
}

export const viewportHeight = (w: number) => (w <= 480 ? 812 : w <= 1024 ? 1024 : 900);

export type NavStatus = 'ok' | 'http-error' | 'blocked' | 'timeout' | 'error';

export interface NavResult {
  status: NavStatus;
  httpStatus?: number;
  title?: string;
  error?: string;
  /** The `load` event did not fire within the cap (slow third-party scripts); the page was used anyway. */
  loadTimedOut?: boolean;
}

const BLOCK_PATTERNS =
  /captcha|are you a robot|are you human|verify you are human|access denied|unusual traffic|just a moment|attention required|request blocked|bot detection|enable javascript and cookies/i;

/**
 * Navigate, wait for network to calm and fonts to load. Never throws.
 * Navigation only waits for DOMContentLoaded (so slow third-party scripts cannot time out the job); the `load`
 * event is then awaited separately up to `loadCapMs` (default 15s) and `loadTimedOut` is set when it never came.
 */
export async function gotoAndSettle(
  page: Page,
  url: string,
  timeoutMs: number,
  settleMs = 400,
  loadCapMs = 15000,
): Promise<NavResult> {
  let httpStatus: number | undefined;
  try {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
    httpStatus = res?.status();
  } catch (e) {
    const msg = (e as Error).message.split('\n')[0];
    return { status: /timeout/i.test(msg) ? 'timeout' : 'error', error: msg };
  }
  let loadTimedOut = false;
  await page.waitForLoadState('load', { timeout: Math.min(loadCapMs, timeoutMs) }).catch(() => {
    loadTimedOut = true;
  });
  await page.waitForLoadState('networkidle', { timeout: Math.min(5000, timeoutMs) }).catch(() => {});
  await page.evaluate(() => (document as Document).fonts?.ready.then(() => true)).catch(() => {});
  if (settleMs) await page.waitForTimeout(settleMs);
  const title = await page.title().catch(() => '');
  const text = await page
    .evaluate(() => (document.body?.innerText ?? '').slice(0, 3000))
    .catch(() => '');
  if (httpStatus && [401, 403, 429, 503].includes(httpStatus) && BLOCK_PATTERNS.test(`${title}\n${text}`))
    return { status: 'blocked', httpStatus, title };
  if (BLOCK_PATTERNS.test(title) || (text.length < 1500 && BLOCK_PATTERNS.test(text)))
    return { status: 'blocked', httpStatus, title };
  if (httpStatus && httpStatus >= 400) return { status: 'http-error', httpStatus, title };
  return { status: 'ok', httpStatus, title, ...(loadTimedOut ? { loadTimedOut } : {}) };
}

/**
 * Scroll through the page in viewport steps to trigger lazy content and IntersectionObserver reveals, then return
 * to top. `stepWaitMs` is the pause per step (reveal libraries often need ~200ms+). The page height is re-read every
 * step because content loaded while scrolling can make it grow.
 */
export async function scrollThrough(page: Page, maxPx = 30000, stepWaitMs = 60): Promise<void> {
  await page
    .evaluate(
      async ([max, wait]) => {
        const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
        for (let y = 0; y < Math.min(document.documentElement.scrollHeight, max); y += step) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, wait));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 150));
      },
      [maxPx, stepWaitMs] as const,
    )
    .catch(() => {});
}

/**
 * Reveal mode only: close popups that block analysis shots (newsletter/discount modals, consent walls) — press
 * Escape, hide fixed/sticky layers that cover > 40% of the viewport (headers stay), and undo scroll locks on
 * html/body so the full page can be captured. Returns how many layers were hidden.
 */
export async function dismissOverlays(page: Page): Promise<number> {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(200).catch(() => {});
  return page
    .evaluate(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let n = 0;
      for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
        const cs = getComputedStyle(el);
        if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        const covered = (Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))) / (vw * vh);
        if (covered < 0.4) continue;
        el.style.setProperty('display', 'none', 'important');
        n++;
      }
      for (const root of [document.documentElement, document.body]) {
        const cs = getComputedStyle(root);
        if (cs.overflow === 'hidden' || cs.overflowY === 'hidden') root.style.setProperty('overflow', 'visible', 'important');
        if (cs.position === 'fixed') root.style.setProperty('position', 'static', 'important');
        if (root === document.body && cs.height === `${vh}px`) root.style.setProperty('height', 'auto', 'important');
      }
      return n;
    })
    .catch(() => 0);
}

/**
 * Make scroll-revealed content visible for analysis screenshots of third-party sites: stop animations and
 * transitions, then force in-flow elements that are still at opacity ~0 (and visible otherwise) to opacity 1 and
 * no transform. Fixed/absolute layers (menus, modals, overlays) are left alone. Returns how many were changed.
 */
export async function forceReveal(page: Page): Promise<number> {
  await page
    .addStyleTag({
      content:
        '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}',
    })
    .catch(() => {});
  return page
    .evaluate(() => {
      let n = 0;
      for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
        const cs = getComputedStyle(el);
        if (Number(cs.opacity) >= 0.1) continue;
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (cs.position === 'fixed' || cs.position === 'absolute') continue;
        if (el.closest('[aria-hidden="true"],[hidden],[role="dialog"],[aria-modal="true"],dialog')) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        el.style.setProperty('opacity', '1', 'important');
        el.style.setProperty('transform', 'none', 'important');
        n++;
      }
      return n;
    })
    .catch(() => 0);
}

/** Run async jobs with a concurrency limit. */
export async function pool<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

/**
 * tsx/esbuild may wrap named inner functions in `__name(...)`, which does not exist
 * inside the page when a function is passed to page.evaluate. Install a no-op shim.
 */
export async function installEvalShim(context: BrowserContext): Promise<void> {
  await context.addInitScript({ content: 'globalThis.__name = globalThis.__name || ((f) => f);' });
}

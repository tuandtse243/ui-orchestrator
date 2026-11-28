/**
 * verify directions — directions/{a,b,c}/index.html and their screenshots.
 *
 *  direction-html      directions/a|b|c/index.html exist
 *  tokens-check        the <style id="tokens"> block of each passes the `tokens:check` rules (scripts/tokens.ts, called in-process)
 *  screenshots         directions/shots/<x>-index.html/{1440,375}/full.png exist
 *  cta-first-screen    [browser] the first visible [data-primary-cta] sits fully inside the first screen at 1440 and 375
 *                      (qa/lib/layout.ts checkPrimaryCta, the logic of the `layout` gate; a direction without
 *                      [data-primary-cta] fails, design-direction requires it on the hero)
 *  overflow            [browser] no horizontal overflow at 375, 768 and 1440 (qa/lib/layout.ts checkOverflow, the `overflow` gate)
 * Browser rules open the file:// URL of each direction in Chromium; `--no-browser` skips them and records them in `skipped`.
 * Set STUDIO_QA_CHANNEL=chrome to launch the installed Chrome instead of Playwright's bundled Chromium.
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkTokenFile, readTokenSource } from '../../scripts/tokens';
import { gotoAndSettle, installEvalShim, viewportHeight } from '../lib/common';
import { checkOverflow, checkPrimaryCta } from '../lib/layout';
import { exists } from './md';
import type { Failure, StepFn } from './types';

export const DIRECTIONS = ['a', 'b', 'c'] as const;
export const OVERFLOW_VIEWPORTS = [375, 768, 1440];
export const CTA_VIEWPORTS = [1440, 375];

export const BROWSER_RULES = ['cta-first-screen', 'overflow'];

export async function checkPageInBrowser(url: string, file: string): Promise<Failure[]> {
  const { chromium } = await import('playwright');
  const failures: Failure[] = [];
  const channel = process.env.STUDIO_QA_CHANNEL;
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    const run = async <T>(w: number, fn: (p: import('playwright').Page) => Promise<T>): Promise<T | { pass: false; error: string }> => {
      const ctx = await browser.newContext({ viewport: { width: w, height: viewportHeight(w) } });
      await installEvalShim(ctx);
      try {
        const page = await ctx.newPage();
        const nav = await gotoAndSettle(page, url, 30000);
        if (nav.status !== 'ok') return { pass: false, error: `navigation ${nav.status}: ${nav.error ?? nav.httpStatus ?? ''}` };
        return await fn(page);
      } catch (e) {
        return { pass: false, error: (e as Error).message.split('\n')[0] };
      } finally {
        await ctx.close().catch(() => {});
      }
    };
    for (const w of CTA_VIEWPORTS) {
      const r = (await run(w, (p) => checkPrimaryCta(p, '[data-primary-cta]', true))) as { pass: boolean; error?: string };
      if (!r.pass) failures.push({ rule: 'cta-first-screen', file, detail: `@${w}: ${r.error ?? 'primary CTA outside the first screen'}` });
    }
    for (const w of OVERFLOW_VIEWPORTS) {
      const r = (await run(w, checkOverflow)) as { pass: boolean; error?: string; scrollWidth?: number; clientWidth?: number; offenders?: { element: string }[] };
      if (!r.pass) {
        const why = r.error ?? `scrollWidth ${r.scrollWidth} > clientWidth ${r.clientWidth}${r.offenders?.length ? ` (e.g. ${r.offenders.slice(0, 3).map((o) => o.element).join(', ')})` : ''}`;
        failures.push({ rule: 'overflow', file, detail: `@${w}: ${why}` });
      }
    }
  } finally {
    await browser.close();
  }
  return failures;
}

export const verifyDirections: StepFn = async ({ project, noBrowser }) => {
  const failures: Failure[] = [];
  const present: string[] = [];
  for (const x of DIRECTIONS) {
    const file = `directions/${x}/index.html`;
    const abs = join(project, file);
    if (!exists(abs)) {
      failures.push({ rule: 'direction-html', file, detail: 'file not found' });
      continue;
    }
    present.push(x);
    try {
      const { errors } = checkTokenFile(readTokenSource(abs));
      for (const e of errors) failures.push({ rule: 'tokens-check', file, detail: e });
    } catch (e) {
      failures.push({ rule: 'tokens-check', file, detail: (e as Error).message });
    }
  }
  for (const x of DIRECTIONS) {
    for (const w of [1440, 375]) {
      const file = `directions/shots/${x}-index.html/${w}/full.png`;
      if (!exists(join(project, file))) failures.push({ rule: 'screenshots', file, detail: `${w}px screenshot not found` });
    }
  }
  if (noBrowser) return { failures, skipped: BROWSER_RULES };
  for (const x of present) {
    const file = `directions/${x}/index.html`;
    try {
      failures.push(...(await checkPageInBrowser(pathToFileURL(join(project, file)).href, file)));
    } catch (e) {
      failures.push({ rule: 'browser-unavailable', file, detail: (e as Error).message.split('\n')[0] });
    }
  }
  return { failures };
};

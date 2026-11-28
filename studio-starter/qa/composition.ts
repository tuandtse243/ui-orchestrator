/**
 * qa/composition.ts — composition repetition check on rendered pages (design-build "Bố cục theo nội dung").
 *
 *   npm run check:composition -- [--config qa/shoot.config.json] [--base-url URL] [--routes /a,/b] [--url URL ...]
 *                                [--max 2] [--out FILE.json]
 *
 * For every page (default: the routes of qa/shoot.config.json, without `?state=` variants) it opens the page at
 * 1440px and reads every `[data-section]`. Fails (exit 1) when
 *   - one `data-composition` value appears more than --max times (default 2) on a page, or
 *   - a `[data-section]` has no `data-composition` (the check cannot see it).
 * Works with `file://` direction pages too. Writes a JSON report when --out is given.
 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { gotoAndSettle, list, loadJson, num, parseArgs, resolveUrl, str } from './lib/common';

interface PageReport {
  url: string;
  status: string;
  counts: Record<string, number>;
  repeated: string[];
  untagged: string[];
}

export function evaluateCompositions(
  sections: { name: string; composition: string | null }[],
  max: number,
): Pick<PageReport, 'counts' | 'repeated' | 'untagged'> {
  const counts: Record<string, number> = {};
  const untagged: string[] = [];
  for (const s of sections) {
    if (!s.composition) untagged.push(s.name);
    else counts[s.composition] = (counts[s.composition] ?? 0) + 1;
  }
  const repeated = Object.entries(counts)
    .filter(([, n]) => n > max)
    .map(([c, n]) => `${c} ×${n}`);
  return { counts, repeated, untagged };
}

async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const { config } = loadJson<{ baseUrl?: string; routes?: (string | { path?: string; url?: string })[] }>(
    str(args.config),
    list(args.url).length ? undefined : 'qa/shoot.config.json',
  );
  const max = num(args.max, 2);
  const baseUrl = str(args['base-url']) ?? process.env.BASE_URL ?? config?.baseUrl;
  let targets = list(args.url);
  if (!targets.length) {
    const routes = list(args.routes).length
      ? list(args.routes)
      : (config?.routes ?? []).map((r) => (typeof r === 'string' ? r : (r.url ?? r.path ?? '/')));
    targets = routes.filter((r) => !/^\/__/.test(r)).map((r) => resolveUrl(baseUrl, r));
  } else targets = targets.map((u) => resolveUrl(undefined, u));
  if (!targets.length) {
    console.error('check:composition: no pages. Pass --url, --routes or a config with routes.');
    process.exit(2);
  }

  const browser = await chromium.launch(process.env.STUDIO_QA_CHANNEL ? { channel: process.env.STUDIO_QA_CHANNEL } : undefined);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const reports: PageReport[] = [];
  for (const url of targets) {
    const nav = await gotoAndSettle(page, url, 30000);
    const sections =
      nav.status === 'ok'
        ? await page.$$eval('[data-section]', (els) =>
            els.map((el, i) => ({
              name: el.getAttribute('data-section') || `#${i + 1}`,
              composition: el.getAttribute('data-composition'),
            })),
          )
        : [];
    reports.push({ url, status: nav.status, ...evaluateCompositions(sections, max) });
  }
  await browser.close();

  let fail = false;
  for (const r of reports) {
    const bad = r.status !== 'ok' || r.repeated.length > 0 || r.untagged.length > 0;
    fail ||= bad;
    const summary = Object.entries(r.counts).map(([c, n]) => `${c}×${n}`).join(', ') || 'no sections';
    console.log(`${bad ? 'FAIL' : 'PASS'}  ${r.url}  [${summary}]`);
    if (r.status !== 'ok') console.log(`      page did not load: ${r.status}`);
    if (r.repeated.length) console.log(`      same composition more than ${max}× on the page: ${r.repeated.join(', ')}`);
    if (r.untagged.length) console.log(`      [data-section] without data-composition: ${r.untagged.join(', ')}`);
  }
  const out = str(args.out);
  if (out) writeFileSync(out, JSON.stringify({ pass: !fail, max, pages: reports }, null, 2));
  process.exit(fail ? 1 : 0);
}

if (process.argv[1]?.endsWith('composition.ts')) main();

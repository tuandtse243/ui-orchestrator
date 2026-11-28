/**
 * verify handoff — the delivered site under projects/<slug>/site/.
 *
 *  site-readme     site/README.md exists
 *  sample-table    the hand-off report (site/README.md) OPENS with the "Sample values to replace" table: the first "##"
 *                  section has a heading matching /sample values|giá trị mẫu/ and a table with an ID column (S1, S2 …, unique).
 *                  A single "none" row = no samples.
 *  sample-ids      `data-sample="<id>"` marks every sample value on the site. gates.ts records, per target URL, the sorted
 *                  distinct data-sample values it found in the rendered DOM (`meta.samples`). The union over the final
 *                  gates.json of every page must equal the set of ids in the report table: ids on the site but not in the
 *                  table, and ids in the table but not on the site, are both failures; an empty data-sample is a failure.
 *                  A final gates.json without `meta.samples` fails: "rerun gates (v2 records sample ids)".
 *  gates-final     the latest gates.json of every page passes AND is complete (all 7 gates ran). A page is
 *                  - flat layout `qa/iter-NN/gates.json` (NN is numbered globally, one page per iteration): a distinct pathname
 *                    of `meta.targets` (query and host stripped, so ?state= variants are one page); the page's gates.json is the
 *                    highest NN whose targets contain it;
 *                  - per-page layout `qa/iter-NN/<page>/gates.json`: one page per directory, highest NN.
 *  qa-report       site/qa-report/gates.json (or qa-report/<page>/gates.json) exists and passes (design-build's hand-over copy)
 */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { colIndex, exists, isNoneRow, plain, readText, sections, tables } from './md';
import type { Failure, StepFn } from './types';

const SAMPLE_HEADING = /sample values|giá trị mẫu/i;

/** Ids in the opening sample table of the README, or an error string. */
export function sampleTableIds(readme: string): { ids: string[] } | { error: string } {
  const first = sections(readme).filter((s) => s.level === 2)[0];
  if (!first) return { error: 'README.md has no "##" sections' };
  if (!SAMPLE_HEADING.test(first.title)) {
    return { error: `the first section of README.md is "${first.title}"; the hand-off report must open with the "Sample values to replace" table` };
  }
  const t = tables(first.body)[0];
  if (!t) return { error: `section "${first.title}" has no table` };
  const idc = colIndex(t, /^(id|sample id)$/i);
  if (idc < 0) return { error: `the sample table has no ID column (S1, S2 …); header: ${t.header.map(plain).join(' | ')}` };
  const ids: string[] = [];
  for (const r of t.rows.filter((x) => !isNoneRow(x))) {
    const id = plain(r[idc] ?? '').toUpperCase();
    if (!/^S\d+$/.test(id)) return { error: `table id "${id}" is not of the form S1, S2 …` };
    if (ids.includes(id)) return { error: `table id ${id} appears twice` };
    ids.push(id);
  }
  return { ids };
}

interface GatesFile {
  pass?: boolean;
  complete?: boolean;
  meta?: { targets?: string[]; samples?: Record<string, string[]> };
}

const readGates = (path: string): GatesFile | string => {
  try {
    return JSON.parse(readText(path)) as GatesFile;
  } catch (e) {
    return `unreadable JSON: ${(e as Error).message}`;
  }
};

function judge(g: GatesFile | string, file: string): Failure | null {
  if (typeof g === 'string') return { rule: 'gates-final', file, detail: g };
  if (g.pass !== true) return { rule: 'gates-final', file, detail: 'pass is not true' };
  if (g.complete !== true) return { rule: 'gates-final', file, detail: 'incomplete run (some gates skipped); the hand-off needs all 7 gates' };
  return null;
}

const pathOf = (u: string): string => {
  try {
    return new URL(u).pathname || '/';
  } catch {
    return u.split(/[?#]/)[0];
  }
};

/** Final gates.json files, one per page (see header), plus problems found while looking. */
export function latestGates(project: string): { files: string[]; problems: Failure[] } {
  const qa = join(project, 'qa');
  const problems: Failure[] = [];
  if (!exists(qa)) return { files: [], problems };
  const best = new Map<string, { file: string; iter: number }>();
  const consider = (page: string, file: string, iter: number) => {
    const cur = best.get(page);
    if (!cur || iter > cur.iter) best.set(page, { file, iter });
  };
  for (const d of readdirSync(qa)) {
    const m = d.match(/^iter-(\d+)$/);
    if (!m) continue;
    if (!statSync(join(qa, d)).isDirectory()) {
      problems.push({ rule: 'gates-final', file: `qa/${d}`, detail: `${d} is a file, not an iteration directory` });
      continue;
    }
    const iter = Number(m[1]);
    const flat = `qa/${d}/gates.json`;
    if (exists(join(project, flat))) {
      const g = readGates(join(project, flat));
      const paths = typeof g === 'string' ? [] : [...new Set((g.meta?.targets ?? []).map(pathOf))].sort();
      if (!paths.length) consider(`flat:${flat}`, flat, iter); // unreadable or no targets: judged on its own
      for (const p of paths) consider(`flat:${p}`, flat, iter);
    }
    for (const sub of readdirSync(join(qa, d))) {
      const f = `qa/${d}/${sub}/gates.json`;
      if (exists(join(project, f))) consider(`dir:${sub}`, f, iter);
    }
  }
  return { files: [...new Set([...best.values()].map((v) => v.file))].sort(), problems };
}

export const verifyHandoff: StepFn = ({ project }) => {
  const failures: Failure[] = [];
  const site = join(project, 'site');

  let tableIds: string[] | null = null;
  const readme = join(site, 'README.md');
  if (!exists(readme)) failures.push({ rule: 'site-readme', file: 'site/README.md', detail: 'site/README.md not found' });
  else {
    const r = sampleTableIds(readText(readme));
    if ('error' in r) failures.push({ rule: 'sample-table', file: 'site/README.md', detail: r.error });
    else tableIds = r.ids;
  }

  const latest = latestGates(project);
  failures.push(...latest.problems);
  if (!latest.files.length && !latest.problems.length) failures.push({ rule: 'gates-final', file: 'qa', detail: 'no qa/iter-NN/gates.json found' });
  const siteIds = new Set<string>();
  for (const file of latest.files) {
    const g = readGates(join(project, file));
    const f = judge(g, file);
    if (f) failures.push(f);
    if (typeof g === 'string') continue;
    const samples = g.meta?.samples;
    if (!samples) {
      failures.push({ rule: 'sample-ids', file, detail: 'no meta.samples in this gates.json; rerun gates (v2 records sample ids)' });
      continue;
    }
    for (const [url, ids] of Object.entries(samples)) {
      for (const id of ids) {
        if (!/^S\d+$/i.test(id)) failures.push({ rule: 'sample-ids', file, detail: `${url}: data-sample="${id}" is not a sample id (expected S1, S2 …)` });
        else siteIds.add(id.toUpperCase());
      }
    }
  }
  if (tableIds) {
    const missing = [...siteIds].filter((i) => !tableIds!.includes(i)).sort();
    const extra = tableIds.filter((i) => !siteIds.has(i));
    if (missing.length) failures.push({ rule: 'sample-ids', file: 'site/README.md', detail: `on the site (data-sample) but missing from the sample table: ${missing.join(', ')}` });
    if (extra.length) failures.push({ rule: 'sample-ids', file: 'site/README.md', detail: `in the sample table but not on the site (no data-sample element): ${extra.join(', ')}` });
  }

  const rep = join(site, 'qa-report');
  const copies: string[] = [];
  if (exists(join(rep, 'gates.json'))) copies.push('site/qa-report/gates.json');
  if (exists(rep) && statSync(rep).isDirectory()) for (const s of readdirSync(rep)) if (exists(join(rep, s, 'gates.json'))) copies.push(`site/qa-report/${s}/gates.json`);
  if (!copies.length) failures.push({ rule: 'qa-report', file: 'site/qa-report', detail: 'no gates.json copied into site/qa-report/' });
  for (const c of copies) {
    const f = judge(readGates(join(project, c)), c);
    if (f) failures.push({ ...f, rule: 'qa-report' });
  }
  return { failures };
};

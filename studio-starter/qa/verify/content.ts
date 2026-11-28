/**
 * verify content — checks projects/<slug>/content.md (the final deck; content.draft.md is never verified).
 *
 *  content-exists      content.md exists
 *  page-covered        every page marked in build scope in brief.md (section 8, "In build scope" = yes/có/✓…) has an H2
 *                      in content.md that names it: by its backticked route (`/orders`) when the page cell has one,
 *                      else by the cell text before the first "("
 *  page-sections       each page H2 (an H2 containing "(P0|P1|P2|P3)" or matching a scope page) has at least one H3 section
 *  section-copy        every H3 section of a page has copy: at least one line whose text, after list markers and a
 *                      "Label:" prefix, is not blank / dash / TBD
 *  no-template-braces  no "{{" anywhere
 *  sample-table        sample values carry ids. The "Sample values to replace" table (heading matching /sample values|giá trị mẫu/)
 *                      has an ID column (S1, S2 …, unique) and a Value column. Every inline marker must be written
 *                      `"value" [SAMPLE S1]`: the value in quotes right before the marker, the id of its table row.
 *                      Failures: marker without an id, unquoted value, unknown id, value differing from the row's value
 *                      (compared case/whitespace/quote-insensitively, otherwise exactly), and table rows never used.
 */
import { join } from 'node:path';
import { colIndex, exists, isBlank, isNoneRow, plain, readText, sections, tables, type Section } from './md';
import type { Failure, StepFn } from './types';

const SAMPLE_HEADING = /sample values|giá trị mẫu/i;
const norm = (s: string): string => plain(s).replace(/["“”'‘’]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

const YES = /^(yes|có|y|true|✓|x)(?=$|[\s(,;])/i;
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A predicate telling whether a content.md heading names the page of a sitemap cell. */
function pageMatcher(cell: string): (title: string) => boolean {
  const route = cell.match(/`(\/[^`\s]*)`/)?.[1];
  if (route) {
    const re = new RegExp(`(^|[\\s(])${esc(route)}(?=$|[\\s(),;:—–-])`);
    return (title) => re.test(plain(title));
  }
  const name = norm(plain(cell).split('(')[0]);
  return (title) => name.length > 0 && norm(title).includes(name);
}

/** Pages with "In build scope" = yes in brief.md section 8 (raw first-column cells). */
function scopePages(project: string): string[] {
  const p = join(project, 'brief.md');
  if (!exists(p)) return [];
  const secs = sections(readText(p));
  const map = secs.find((s) => s.level === 2 && (/^8\s*[.)]/.test(s.title) || /sitemap|page inventory/i.test(s.title)));
  if (!map) return [];
  const pages: string[] = [];
  for (const t of tables(map.body)) {
    const sc = colIndex(t, /build scope|phạm vi build/i);
    if (sc < 0) continue;
    for (const r of t.rows) if (YES.test(plain(r[sc] ?? ''))) pages.push(r[0] ?? '');
  }
  return pages.filter((c) => plain(c));
}

const hasCopy = (body: string): boolean =>
  body.split('\n').some((raw) => {
    const l = raw.replace(/<!--.*?-->/g, '').trim();
    if (!l || /^(---+|\|?[\s|:-]+\|?)$/.test(l)) return false;
    const text = plain(l.replace(/^([-*+]|\d+[.)])\s+/, '').replace(/^\**[^:\n]{1,40}:\**\s*/, ''));
    return !isBlank(text) && !/^(\.\.\.|…)$/.test(text);
  });

export interface SampleMarker {
  id: string | null;
  /** The quoted value right before the marker, or null when it is not quoted. */
  value: string | null;
  line: number;
}

/** Inline markers `"value" [SAMPLE S1]`. */
export function sampleMarkers(text: string): SampleMarker[] {
  const out: SampleMarker[] = [];
  text.split('\n').forEach((line, i) => {
    const re = /\[SAMPLE(?:\s+(S\d+))?\]/gi;
    for (let m = re.exec(line); m; m = re.exec(line)) {
      const before = line.slice(0, m.index).replace(/\s+$/, '');
      const q = before.match(/(?:"([^"]*)"|“([^”]*)”)$/);
      out.push({ id: m[1] ? m[1].toUpperCase() : null, value: q ? (q[1] ?? q[2]) : null, line: i + 1 });
    }
  });
  return out;
}

const same = (a: string, b: string): boolean => norm(a) === norm(b);

export const verifyContent: StepFn = ({ project }) => {
  const failures: Failure[] = [];
  const path = join(project, 'content.md');
  if (!exists(path)) {
    return {
      failures: [{ rule: 'content-exists', file: 'content.md', detail: exists(join(project, 'content.draft.md')) ? 'content.md not found (content.draft.md is only the draft; run the content-writer voice pass)' : 'content.md not found' }],
    };
  }
  const md = readText(path);
  const secs = sections(md);

  md.split('\n').forEach((l, i) => {
    if (l.includes('{{')) failures.push({ rule: 'no-template-braces', file: 'content.md', detail: `line ${i + 1}: "{{" left in the copy` });
  });

  // pages
  const h2 = secs.filter((s) => s.level === 2);
  const scope = scopePages(project);
  const matchers = scope.map((c) => ({ c, m: pageMatcher(c) }));
  for (const { c, m } of matchers) {
    if (!h2.some((s) => m(s.title))) failures.push({ rule: 'page-covered', file: 'content.md', detail: `page "${plain(c)}" is in build scope but has no "## …" section naming it in content.md` });
  }
  const isPage = (s: Section) => /\(P[0-3]\)/i.test(s.title) || matchers.some(({ m }) => m(s.title));
  for (const page of h2.filter(isPage)) {
    const subs = secs.filter((s) => s.level === 3 && s.line > page.line && s.line < page.line + page.body.split('\n').length + 1);
    if (!subs.length) failures.push({ rule: 'page-sections', file: 'content.md', detail: `page "${plain(page.title).slice(0, 60)}" has no "### section" with copy` });
    for (const s of subs) {
      if (!hasCopy(s.body)) failures.push({ rule: 'section-copy', file: 'content.md', detail: `section "${plain(s.title).split('·')[0].trim()}" (line ${s.line}) has no copy` });
    }
  }

  // sample values
  const tableSec = secs.find((s) => SAMPLE_HEADING.test(s.title));
  const lines = md.split('\n');
  const tableEnd = tableSec ? tableSec.line + tableSec.body.split('\n').length : 0;
  const body = tableSec ? lines.filter((_, i) => i + 1 < tableSec.line || i + 1 > tableEnd).join('\n') : md;
  const markers = sampleMarkers(body);
  const rows = new Map<string, string>();
  if (tableSec) {
    const t = tables(tableSec.body).find((x) => colIndex(x, /^value|giá trị/i) >= 0);
    const idc = t ? colIndex(t, /^(id|sample id)$/i) : -1;
    if (!t) failures.push({ rule: 'sample-table', file: 'content.md', detail: `"${tableSec.title}" has no table with a Value column` });
    else if (idc < 0) failures.push({ rule: 'sample-table', file: 'content.md', detail: `the sample table has no ID column (S1, S2 …); header: ${t.header.map(plain).join(' | ')}` });
    else {
      const vc = colIndex(t, /^value|giá trị/i);
      for (const r of t.rows.filter((x) => !isNoneRow(x))) {
        const id = plain(r[idc] ?? '').toUpperCase();
        if (!/^S\d+$/.test(id)) failures.push({ rule: 'sample-table', file: 'content.md', detail: `table row id "${id}" is not of the form S1, S2 …` });
        else if (rows.has(id)) failures.push({ rule: 'sample-table', file: 'content.md', detail: `table id ${id} is used by more than one row` });
        else rows.set(id, r[vc] ?? '');
      }
    }
  } else if (markers.length) {
    failures.push({ rule: 'sample-table', file: 'content.md', detail: 'content has [SAMPLE] values but no "Sample values to replace" table' });
  }
  const used = new Set<string>();
  for (const m of markers) {
    if (!m.id) failures.push({ rule: 'sample-table', file: 'content.md', detail: `line ${m.line}: [SAMPLE] must name its table row, e.g. "value" [SAMPLE S1]` });
    else if (m.value === null) failures.push({ rule: 'sample-table', file: 'content.md', detail: `line ${m.line}: quote the sample value right before the marker: "value" [SAMPLE ${m.id}]` });
    else if (!rows.has(m.id)) failures.push({ rule: 'sample-table', file: 'content.md', detail: `line ${m.line}: [SAMPLE ${m.id}] has no row ${m.id} in the Sample values to replace table` });
    else if (!same(m.value, rows.get(m.id)!)) failures.push({ rule: 'sample-table', file: 'content.md', detail: `line ${m.line}: value "${m.value.slice(0, 60)}" differs from the table value of ${m.id} ("${plain(rows.get(m.id)!).slice(0, 60)}")` });
    else used.add(m.id);
  }
  for (const [id, v] of rows) {
    if (!used.has(id)) failures.push({ rule: 'sample-table', file: 'content.md', detail: `table row ${id} "${plain(v).slice(0, 60)}" is not used by any inline [SAMPLE ${id}]` });
  }
  return { failures };
};

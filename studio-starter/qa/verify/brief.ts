/**
 * verify brief — mechanical checks on projects/<slug>/brief.md and brief-review.md.
 *
 *  brief-exists          brief.md exists
 *  sections              the 12 sections of design-brief exist. A section counts as present when a heading starts with
 *                        its number ("## 4. …") or its title matches the English/Vietnamese keyword below. Section 7
 *                        (Current state) is only required when input/current-site exists (skill: "only when there is an old site").
 *  requirements-source   every row of every table in section 4 (Requirements) has a non-blank Source column
 *  page-primary-action   every P0/P1 row of the sitemap table (section 8) has a primary action, or "?" together with a
 *                        client question (a Q# in the cell, or a question row in section 12 that names the page)
 *  brief-review-exists   brief-review.md exists
 *  assumption-risk       every assumption row of brief-review.md has Risk = low | med | high
 */
import { join } from 'node:path';
import { colIndex, exists, isBlank, isNoneRow, plain, readText, sections, tables, type Section } from './md';
import type { Failure, StepFn } from './types';

const SECTIONS: { n: number; name: string; re: RegExp }[] = [
  { n: 1, name: 'Summary', re: /summary|tóm tắt/i },
  { n: 2, name: 'Business goals', re: /business goals?|mục tiêu/i },
  { n: 3, name: 'Users and what they need to do', re: /^users?\b|user và|người dùng/i },
  { n: 4, name: 'Requirements', re: /requirements?|yêu cầu/i },
  { n: 5, name: 'Constraints', re: /constraints?|ràng buộc/i },
  { n: 6, name: 'Site language', re: /site language|ngôn ngữ/i },
  { n: 7, name: 'Current state', re: /current state|hiện trạng/i },
  { n: 8, name: 'Sitemap and page inventory', re: /sitemap|page inventory/i },
  { n: 9, name: 'States to design', re: /states? to design|trạng thái/i },
  { n: 10, name: 'Classification', re: /classification|phân loại/i },
  { n: 11, name: 'Assumptions', re: /assumptions?|giả định/i },
  { n: 12, name: 'Questions for the client', re: /questions?|câu hỏi/i },
];

/**
 * Assign H2 headings to the 12 sections; a heading satisfies at most one section.
 * Pass 1: numbered headings ("## 4. …") claim their number (first one wins). Pass 2: for each section still unassigned,
 * the first unclaimed, un-numbered H2 whose title matches the section's keyword.
 */
function assignSections(secs: Section[]): Map<number, Section> {
  const h2 = secs.filter((s) => s.level === 2);
  const out = new Map<number, Section>();
  const claimed = new Set<Section>();
  for (const h of h2) {
    const m = h.title.match(/^(\d+)\s*[.)]/);
    const n = m ? Number(m[1]) : 0;
    if (n >= 1 && n <= 12 && !out.has(n)) {
      out.set(n, h);
      claimed.add(h);
    }
  }
  for (const def of SECTIONS) {
    if (out.has(def.n)) continue;
    const h = h2.find((x) => !claimed.has(x) && !/^\d+\s*[.)]/.test(x.title) && def.re.test(x.title));
    if (h) {
      out.set(def.n, h);
      claimed.add(h);
    }
  }
  return out;
}

export const verifyBrief: StepFn = ({ project }) => {
  const failures: Failure[] = [];
  const briefPath = join(project, 'brief.md');
  if (!exists(briefPath)) {
    return { failures: [{ rule: 'brief-exists', file: 'brief.md', detail: 'brief.md not found' }] };
  }
  const secs = sections(readText(briefPath));
  const oldSite = exists(join(project, 'input', 'current-site'));
  const assigned = assignSections(secs);
  const findSection = (n: number) => assigned.get(n);

  for (const s of SECTIONS) {
    if (s.n === 7 && !oldSite) continue;
    if (!findSection(s.n)) {
      failures.push({ rule: 'sections', file: 'brief.md', detail: `missing section ${s.n} "${s.name}" (expected a "## ${s.n}. …" heading)` });
    }
  }

  // Requirements: source column.
  const req = findSection(4);
  if (req) {
    const ts = tables(req.body);
    for (const t of ts) {
      const src = colIndex(t, /^(source|sources|nguồn)\b/i);
      if (src < 0) {
        failures.push({ rule: 'requirements-source', file: 'brief.md', detail: `table in section 4 (header: ${t.header.map(plain).join(' | ').slice(0, 60)}) has no Source column` });
        continue;
      }
      t.rows.forEach((row, i) => {
        if (isBlank(row[src] ?? '')) {
          failures.push({
            rule: 'requirements-source',
            file: 'brief.md',
            detail: `requirement row ${i + 1} has no source ("${plain(row.find((c, k) => k !== src && !isBlank(c)) ?? row.join(' | ')).slice(0, 80)}")`,
          });
        }
      });
    }
    if (!ts.length) failures.push({ rule: 'requirements-source', file: 'brief.md', detail: 'section 4 has no requirements table' });
  }

  // Sitemap: P0/P1 pages need a primary action or a question.
  const map = findSection(8);
  if (map) {
    const qs = findSection(12);
    const questionRows = qs ? tables(qs.body).flatMap((t) => t.rows).filter((r) => !isNoneRow(r)).map((r) => plain(r.join(' ')).toLowerCase()) : [];
    let found = false;
    for (const t of tables(map.body)) {
      const pri = colIndex(t, /priority|ưu tiên/i);
      const act = colIndex(t, /primary action|hành động chính/i);
      if (pri < 0 || act < 0) continue;
      found = true;
      for (const row of t.rows) {
        if (!/^P[01]\b/i.test(plain(row[pri] ?? ''))) continue;
        const action = row[act] ?? '';
        if (!(isBlank(action) || /^\?/.test(plain(action)))) continue; // has a real action
        if (/\bQ\d+\b/i.test(action)) continue; // "? (Q3)": the open question is referenced
        const pageCell = plain(row[0] ?? '');
        const tokens = [...new Set(pageCell.toLowerCase().split(/[^\p{L}\p{N}/-]+/u).filter((w) => w.length >= 3))];
        const hasQuestion = tokens.length > 0 && questionRows.some((q) => tokens.some((w) => q.includes(w))); // no word to match on (e.g. only "/") → needs an explicit Q# in the action cell
        if (!hasQuestion) {
          failures.push({
            rule: 'page-primary-action',
            file: 'brief.md',
            detail: `page "${pageCell}" (${plain(row[pri])}) has no primary action and no client question about it (put "? (Q#)" in the action cell when the page name has no words)`,
          });
        }
      }
    }
    if (!found) failures.push({ rule: 'page-primary-action', file: 'brief.md', detail: 'section 8 has no sitemap table with Priority and Primary action columns' });
  }

  // brief-review.md
  const reviewPath = join(project, 'brief-review.md');
  if (!exists(reviewPath)) {
    failures.push({ rule: 'brief-review-exists', file: 'brief-review.md', detail: 'brief-review.md not found (run the brief-reviewer agent)' });
  } else {
    const rs = sections(readText(reviewPath)).find((s) => /assumptions?/i.test(s.title));
    const t = rs && tables(rs.body).find((x) => colIndex(x, /^risk\b|rủi ro/i) >= 0);
    if (!t) {
      failures.push({ rule: 'assumption-risk', file: 'brief-review.md', detail: 'no Assumptions table with a Risk column' });
    } else {
      const risk = colIndex(t, /^risk\b|rủi ro/i);
      t.rows.filter((r) => !isNoneRow(r)).forEach((row) => {
        const v = plain(row[risk] ?? '').toLowerCase();
        if (!['low', 'med', 'high'].includes(v)) {
          failures.push({ rule: 'assumption-risk', file: 'brief-review.md', detail: `assumption ${plain(row[0] ?? '?')} has risk "${v}", expected low | med | high` });
        }
      });
    }
  }
  return { failures };
};

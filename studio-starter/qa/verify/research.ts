/**
 * verify research — checks research/cards/*.md (frontmatter per design-research / design-researcher).
 *
 *  card-count        1..12 cards
 *  out-of-industry   >= 3 cards tagged out-of-industry: `outside_industry: true`, or a tag / angle
 *                    out-of-industry | outside-industry | outside_industry
 *  card-url          every card has an http(s) `url`
 *  card-image        every card lists `screenshots` (or `images`) and at least one of them exists under the project
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { exists, frontmatter, readText } from './md';
import type { Failure, StepFn } from './types';

const OUT = /^out(side)?[-_ ]of[-_ ]industry$|^outside[-_ ]industry$/i;
const asList = (v: string | string[] | undefined): string[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

export const verifyResearch: StepFn = ({ project }) => {
  const failures: Failure[] = [];
  const dir = join(project, 'research', 'cards');
  const files = exists(dir) ? readdirSync(dir).filter((f) => /^C\d+.*\.md$/i.test(f)).sort() : [];
  if (files.length === 0) {
    return { failures: [{ rule: 'card-count', file: 'research/cards', detail: 'no cards found (expected research/cards/C01.md …)' }] };
  }
  if (files.length > 12) {
    failures.push({ rule: 'card-count', file: 'research/cards', detail: `${files.length} cards, maximum is 12` });
  }
  let outCount = 0;
  for (const f of files) {
    const file = `research/cards/${f}`;
    const fm = frontmatter(readText(join(dir, f)));
    const flag = String(fm.outside_industry ?? fm['out-of-industry'] ?? '').toLowerCase() === 'true';
    if (flag || [...asList(fm.tags), ...asList(fm.angle)].some((t) => OUT.test(t.trim()))) outCount++;

    const url = String(fm.url ?? '').trim();
    if (!/^https?:\/\/\S+/i.test(url)) failures.push({ rule: 'card-url', file, detail: url ? `url "${url}" is not an http(s) URL` : 'card has no url' });

    const imgs = [...asList(fm.screenshots), ...asList(fm.images)].filter((x) => x && !/^none$/i.test(x));
    if (!imgs.length) failures.push({ rule: 'card-image', file, detail: 'card lists no screenshots' });
    else if (!imgs.some((p) => exists(join(project, p)))) {
      failures.push({ rule: 'card-image', file, detail: `none of the listed images exist: ${imgs.slice(0, 3).join(', ')}` });
    }
  }
  if (outCount < 3) {
    failures.push({ rule: 'out-of-industry', file: 'research/cards', detail: `${outCount} card(s) tagged out-of-industry, need at least 3` });
  }
  return { failures };
};

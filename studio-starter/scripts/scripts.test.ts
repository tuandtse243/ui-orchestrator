// Quick tests for scripts/lint-tokens.ts, scripts/tokens.ts and qa/composition.ts.   npm run test:scripts
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkAgents } from './check-agents';
import { lintPaths } from './lint-tokens';
import { checkTokenFile, diffTokens, extractTokensFromHtml, readTokenSource } from './tokens';
import { evaluateCompositions } from '../qa/composition';
import { appliesAtViewport, viewportListProblems } from '../qa/lib/common';

const fx = (p: string) => new URL(`./__fixtures__/${p}`, import.meta.url).pathname;

/** Expected violations (after the header line): one per "BAD" marker on a line → sorted list of line numbers (repeated per marker). */
function expectedLines(file: string): number[] {
  return readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((l, i) => (i === 0 ? [] : Array((l.match(/\bBAD\b/g) ?? []).length).fill(i + 1))); // line 1 = header
}
const reported = (file: string) => lintPaths([file]).map((v) => v.line).sort((a, b) => a - b);

test('lint:tokens passes on the starter itself', () => {
  const root = new URL('..', import.meta.url).pathname;
  assert.deepEqual(lintPaths([root]).map((v) => `${v.file}:${v.line} ${v.message}`), []);
});

for (const f of ['bad.module.scss', 'bad.module.css', 'Bad.tsx', 'bad.html']) {
  test(`lint:tokens reports exactly the BAD lines of ${f}`, () => {
    const file = fx(`lint-tokens/${f}`);
    assert.deepEqual(reported(file), expectedLines(file));
  });
}

test('lint:tokens: url(...) is never a color, local length vars used as font-size are', () => {
  const msgs = lintPaths([fx('lint-tokens/bad.module.scss')]).map((v) => v.message);
  assert.ok(!msgs.some((m) => /red-tile|fade/.test(m)));
  assert.ok(msgs.some((m) => m.includes('--x-size')));
  assert.ok(msgs.some((m) => m.includes('$fs')));
});

test('tokens: extracts <style id="tokens"> from a direction page and it validates', () => {
  const css = readTokenSource(fx('direction/index.html'));
  assert.match(css, /^\/\* direction: fixture \*\//);
  assert.doesNotMatch(css, /body \{/);
  assert.deepEqual(checkTokenFile(css).errors, []);
});

test('tokens: a page without (or with two) tokens blocks is rejected; data-id="tokens" does not count', () => {
  assert.throws(() => extractTokensFromHtml('<style>:root{}</style>'), /found 0/);
  assert.throws(() => extractTokensFromHtml('<style data-id="tokens">:root{}</style>'), /found 0/);
  const html = readFileSync(fx('direction/index.html'), 'utf8');
  const doubled = html.replace('</head>', '<style id="tokens">:root{}</style></head>');
  assert.throws(() => extractTokensFromHtml(doubled), /found 2/);
});

test('tokens:verify ignores comments/whitespace and reports changed, removed and added tokens', () => {
  const approved = readTokenSource(fx('direction/index.html'));
  const [head, root] = approved.split(':root {');
  const reformatted = `/* extracted from x */\n${head}:root {${root.replace(/;\s*/g, ';\n    ')}`;
  assert.deepEqual(diffTokens(approved, reformatted), []);
  const changed = approved
    .replace('--color-accent: #1f5f53;', '--color-accent: #1a5a4e;')
    .replace(/--radius-full: [^;]+;/, '')
    .replace(':root {', ':root { --x-new: 1px;');
  const diff = diffTokens(approved, changed);
  assert.equal(diff.length, 3);
  assert.ok(diff.some((d) => d.startsWith('--color-accent changed')));
  assert.ok(diff.some((d) => d.startsWith('--radius-full removed')));
  assert.ok(diff.some((d) => d.startsWith('--x-new added')));
});

test('check:composition flags a composition used more than twice and untagged sections', () => {
  const r = evaluateCompositions(
    [
      { name: 'hero', composition: 'split-media' },
      { name: 'a', composition: 'card-grid-3' },
      { name: 'b', composition: 'card-grid-3' },
      { name: 'c', composition: 'card-grid-3' },
      { name: 'faq', composition: null },
    ],
    2,
  );
  assert.deepEqual(r.repeated, ['card-grid-3 ×3']);
  assert.deepEqual(r.untagged, ['faq']);
  assert.deepEqual(evaluateCompositions([{ name: 'a', composition: 'x' }, { name: 'b', composition: 'x' }], 2).repeated, []);
});

test('shoot: capture `viewports` limits the widths it applies at', () => {
  assert.equal(appliesAtViewport({}, 1440), true);
  assert.equal(appliesAtViewport({ viewports: [] }, 1440), false); // empty list is a config error, reported by viewportListProblems
  assert.equal(appliesAtViewport({ viewports: [768, 375] }, 1440), false);
  assert.equal(appliesAtViewport({ viewports: [768, 375] }, 375), true);
});

test('shoot: viewports are coerced, and unusable lists are reported', () => {
  assert.equal(appliesAtViewport({ viewports: ['375'] as unknown as number[] }, 375), true);
  assert.equal(appliesAtViewport({ viewports: ['wide'] as unknown as number[] }, 375), false);
  assert.deepEqual(viewportListProblems('c', { viewports: [375] }, [1440, 375]), []);
  assert.equal(viewportListProblems('c', { viewports: [999] }, [1440, 375]).length, 1);
  assert.equal(viewportListProblems('c', { viewports: ['x', 375] }, [375]).length, 1);
});

const CHECK_AGENTS = fileURLToPath(new URL('./check-agents.ts', import.meta.url));
const tmpDirs: string[] = [];
after(() => tmpDirs.forEach((d) => rmSync(d, { recursive: true, force: true })));
function agentsDir(files: Record<string, string>): string {
  const d = mkdtempSync(join(tmpdir(), 'agents-'));
  tmpDirs.push(d);
  for (const [f, body] of Object.entries(files)) writeFileSync(join(d, f), body);
  return d;
}
const agent = (name: string, model?: string) => `---\nname: ${name}\ndescription: x\ntools: Read\n${model ? `model: ${model}\n` : ''}---\nbody\n`;

test('check:agents passes when every agent declares a valid model', () => {
  const d = agentsDir({ 'a.md': agent('a', 'opus'), 'b.md': agent('b', 'sonnet'), 'c.md': agent('c', 'haiku') });
  assert.deepEqual(checkAgents(d), { total: 3, problems: [] });
  assert.equal(spawnSync('node', ['--import', 'tsx', CHECK_AGENTS, d]).status, 0);
});

test('check:agents fails naming agents with missing or invalid model', () => {
  const d = agentsDir({ 'ok.md': agent('ok', 'sonnet'), 'nomodel.md': agent('nomodel'), 'bad.md': agent('bad', 'gpt4') });
  assert.deepEqual(checkAgents(d).problems.map((p) => p.agent).sort(), ['bad', 'nomodel']);
  const r = spawnSync('node', ['--import', 'tsx', CHECK_AGENTS, d], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /nomodel/);
  assert.match(r.stderr, /bad/);
  assert.doesNotMatch(r.stderr, /\bok\b/);
});

test('check:agents fails when no agents are found, and tolerates a trailing comment on model', () => {
  const empty = agentsDir({});
  assert.equal(spawnSync('node', ['--import', 'tsx', CHECK_AGENTS, empty]).status, 1);
  const commented = agentsDir({ 'a.md': agent('a', 'opus  # pinned') });
  assert.deepEqual(checkAgents(commented).problems, []);
});

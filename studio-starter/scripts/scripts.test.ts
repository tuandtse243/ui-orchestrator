// Quick tests for scripts/lint-tokens.ts, scripts/tokens.ts and qa/composition.ts.   npm run test:scripts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

// gates layout: visually-hidden (sr-only) text near the edge is not content; real text flush to the edge still fails.
import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');

function layoutPass(fixture: string) {
  const out = join(mkdtempSync(join(tmpdir(), 'gates-gutter-')), 'gates.json');
  const url = pathToFileURL(join(here, 'fixtures', fixture)).href;
  const r = spawnSync('node', ['--import', 'tsx', 'qa/gates.ts', '--url', url, '--only', 'layout', '--allow-partial', '--out', out], { cwd: root, encoding: 'utf8' });
  const g = JSON.parse(readFileSync(out, 'utf8'));
  return { r, pass: (g.results?.layout ?? g.gates?.layout).pass as boolean };
}

test('sr-only text touching the edge does not fail the gutter gate', () => {
  const { r, pass } = layoutPass('gutter-sr-only.html');
  expect(pass, r.stdout + r.stderr).toBe(true);
});

test('visible text flush to the edge still fails the gutter gate', () => {
  expect(layoutPass('gutter-flush.html').pass).toBe(false);
});

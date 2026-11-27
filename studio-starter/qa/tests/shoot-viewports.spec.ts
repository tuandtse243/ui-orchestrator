// shoot: per-capture `viewports` — captures only at listed widths, skipped ones leave a warning, bad lists are issues.
import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');
const page = pathToFileURL(join(here, 'fixtures/viewports.html')).href;

function shoot(captureViewports: unknown, extra: string[] = []) {
  const dir = mkdtempSync(join(tmpdir(), 'shoot-vp-'));
  const cfg = join(dir, 'shoot.json');
  writeFileSync(cfg, JSON.stringify({
    viewports: [1440, 375],
    routes: [{ name: 'fx', url: page, captures: [{ name: 'menu', click: '#m', viewports: captureViewports }] }],
  }));
  const out = join(dir, 'out');
  const r = spawnSync('node', ['--import', 'tsx', 'qa/shoot.ts', '--config', cfg, '--out', out, '--strict', ...extra], { cwd: root, encoding: 'utf8' });
  const manifest = existsSync(join(out, 'manifest.json')) ? JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8')) : null;
  const shot = (w: number) => existsSync(join(out, 'fx', String(w), 'capture-menu.png'));
  return { r, manifest, shot };
}

test('capture with viewports [375] is shot only at 375, warns at 1440, and --strict passes', () => {
  const { r, manifest, shot } = shoot([375]);
  expect(r.status, r.stdout + r.stderr).toBe(0);
  expect(shot(375)).toBe(true);
  expect(shot(1440)).toBe(false);
  const at1440 = manifest.results.find((x: { viewport: number }) => x.viewport === 1440);
  expect(at1440.warnings.join('\n')).toMatch(/capture-menu skipped at 1440/);
  expect(at1440.issues).toEqual([]);
});

test('string widths are coerced ("375" works like 375)', () => {
  const { r, shot } = shoot(['375']);
  expect(r.status, r.stdout + r.stderr).toBe(0);
  expect(shot(375)).toBe(true);
  expect(shot(1440)).toBe(false);
});

test('viewports that share no width with the shot widths, or are not numbers, fail --strict', () => {
  for (const bad of [[999], ['wide']]) {
    const { r, manifest } = shoot(bad);
    expect(r.status).toBe(1);
    expect(manifest.results.flatMap((x: { issues: string[] }) => x.issues).join('\n')).toMatch(/viewports/);
  }
});

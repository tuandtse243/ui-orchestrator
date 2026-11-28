// Browser rules of `verify directions` (cta-first-screen, overflow) on small static fixtures.
// Run with a browser available, e.g.  STUDIO_QA_CHANNEL=chrome E2E_BASE_URL=http://localhost:1 npx playwright test qa/tests/verify-directions.spec.ts
import { test, expect } from '@playwright/test';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkPageInBrowser } from '../verify/directions';

const here = fileURLToPath(new URL('.', import.meta.url));
const check = (name: string) => checkPageInBrowser(pathToFileURL(join(here, 'fixtures', 'verify', name)).href, name);

test('a page with the CTA in the first screen and no overflow passes', async () => {
  expect(await check('browser-pass.html')).toEqual([]);
});

test('cta-first-screen fails when the CTA is below the fold (1440 and 375)', async () => {
  const f = await check('browser-cta-below-fold.html');
  const cta = f.filter((x) => x.rule === 'cta-first-screen');
  expect(cta.map((x) => x.detail.split(':')[0]).sort()).toEqual(['@1440', '@375']);
  expect(cta[0].detail).toMatch(/outside the first screen/);
  expect(f.filter((x) => x.rule === 'overflow')).toEqual([]);
});

test('cta-first-screen fails when there is no [data-primary-cta]', async () => {
  const f = await check('browser-no-cta.html');
  expect(f.filter((x) => x.rule === 'cta-first-screen').length).toBe(2);
  expect(f[0].detail).toMatch(/not found/);
});

test('overflow fails at 375 and 768 for a 900px element, not at 1440', async () => {
  const f = await check('browser-overflow.html');
  const ov = f.filter((x) => x.rule === 'overflow').map((x) => x.detail.split(':')[0]).sort();
  expect(ov).toEqual(['@375', '@768']);
  expect(f.filter((x) => x.rule === 'cta-first-screen')).toEqual([]);
});

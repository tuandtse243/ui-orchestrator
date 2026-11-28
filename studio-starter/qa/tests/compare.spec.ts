import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';

// Blind compare page (benchmark/compare, task 4.3). The page and make-data.mjs are copied into a temp
// dir so the real benchmark/compare/{data.js,reveal.js,assets} are never touched.
const compareSrc = resolve(dirname(fileURLToPath(import.meta.url)), '../../../benchmark/compare');
const LABELS = ['skill', 'baseline'];

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf: Buffer) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Buffer) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
/** Tiny solid-colour 2x2 RGB PNG. */
function png(r: number, g: number, b: number) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(2, 0); ihdr.writeUInt32BE(2, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.from([0, r, g, b, r, g, b]);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat([row, row]))), chunk('IEND', Buffer.alloc(0)),
  ]);
}

let root: string;
let pageUrl: string;
let dirA: string;
let dirB: string;
/** asset src -> source label, from the generated data.js + reveal.js */
const srcLabel = new Map<string, string>();

test.beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'compare-e2e-'));
  const page = join(root, 'page');
  mkdirSync(page);
  copyFileSync(join(compareSrc, 'index.html'), join(page, 'index.html'));
  copyFileSync(join(compareSrc, 'make-data.mjs'), join(page, 'make-data.mjs'));
  dirA = mkdtempSync(join(root, 'srcA-'));
  dirB = mkdtempSync(join(root, 'srcB-'));
  const slots = ['home/1440/full.png', 'home/375/full.png', 'pdp/768/section-hero.png'];
  slots.forEach((s, i) => {
    for (const [dir, color] of [[dirA, [200, 30 + i, 30]], [dirB, [30, 30 + i, 200]]] as const) {
      mkdirSync(dirname(join(dir, s)), { recursive: true });
      writeFileSync(join(dir, s), png(...(color as [number, number, number])));
    }
  });
  // An unpaired slot: must be skipped (it would otherwise reveal which side is which).
  mkdirSync(join(dirA, 'extra'), { recursive: true });
  writeFileSync(join(dirA, 'extra/only-a.png'), png(1, 2, 3));

  execFileSync(process.execPath, [
    join(page, 'make-data.mjs'), '--brief', 'landing',
    '--a', dirA, '--a-label', LABELS[0], '--b', dirB, '--b-label', LABELS[1],
  ], { stdio: 'pipe' });

  const read = (f: string, v: string) => {
    const w: Record<string, unknown> = {};
    new Function('window', readFileSync(join(page, f), 'utf8'))(w);
    return w[v] as any;
  };
  const data = read('data.js', 'COMPARE_DATA');
  const labels = read('reveal.js', 'COMPARE_LABELS') as string[];
  expect([...labels].sort()).toEqual([...LABELS].sort());
  expect(data.keys).toEqual([...slots].sort());
  data.sets.forEach((set: { images: string[] }, n: number) => set.images.forEach((s) => srcLabel.set(s, labels[n])));
  // data.js itself must not carry labels or source dirs.
  const dataJs = readFileSync(join(page, 'data.js'), 'utf8');
  for (const leak of [...LABELS, basename(dirA), basename(dirB)]) expect(dataJs).not.toContain(leak);
  pageUrl = pathToFileURL(join(page, 'index.html')).href;
});

test.afterAll(() => rmSync(root, { recursive: true, force: true }));

/** Label actually shown as X, derived from the rendered image srcs (not from anything the page claims). */
async function shownAs(page: Page) {
  const cols = page.locator('#grid > .col');
  await expect(cols).toHaveCount(2);
  const labelOf = async (i: number) => {
    const srcs = await cols.nth(i).locator('img').evaluateAll((imgs) => imgs.map((im) => im.getAttribute('src')!));
    const set = new Set(srcs.map((s) => srcLabel.get(s)));
    expect(set.size, 'one column mixes images from both sources').toBe(1);
    return [...set][0]!;
  };
  return { X: await labelOf(0), Y: await labelOf(1) };
}

function trackReveal(page: Page) {
  const reqs: string[] = [];
  page.on('request', (r) => reqs.push(r.url()));
  return { revealRequested: () => reqs.some((u) => /\/reveal\.js(\?|$)/.test(u)), all: reqs };
}

test('X/Y order changes between page loads (20 loads)', async ({ page }) => {
  const seen = new Set<string>();
  for (let i = 0; i < 20; i++) {
    await page.goto(pageUrl);
    const m = await shownAs(page);
    expect(m.X).not.toBe(m.Y);
    seen.add(m.X);
  }
  expect([...seen].sort()).toEqual([...LABELS].sort());
});

test('nothing reveals the sources before submit; reveal.js not loaded', async ({ page }) => {
  const t = trackReveal(page);
  await page.goto(pageUrl);
  await expect(page.locator('#grid img')).toHaveCount(6); // 3 paired slots x 2, unpaired slot skipped
  const text = (await page.locator('body').innerText()).toLowerCase();
  const srcs = await page.locator('img').evaluateAll((imgs) => imgs.map((im) => im.getAttribute('src') ?? ''));
  const attrs = await page.evaluate(() =>
    [...document.querySelectorAll('*')].flatMap((el) => [...el.attributes].map((a) => `${a.name}=${a.value}`)).join('\n'),
  );
  for (const leak of [...LABELS, basename(dirA), basename(dirB), 'srca', 'srcb', 'only-a']) {
    expect(text).not.toContain(leak.toLowerCase());
    for (const s of srcs) expect(s.toLowerCase()).not.toContain(leak.toLowerCase());
    expect(attrs.toLowerCase()).not.toContain(leak.toLowerCase());
  }
  expect(await page.evaluate(() => (window as any).COMPARE_LABELS)).toBeUndefined();
  expect(t.all.some((u) => u.endsWith('/data.js')), 'request tracking sees file:// scripts').toBe(true);
  expect(t.revealRequested()).toBe(false);
  await expect(page.locator('#reveal')).toBeHidden();
});

test('submit requires a pick and a non-blank reason', async ({ page }) => {
  const t = trackReveal(page);
  await page.goto(pageUrl);
  const submit = page.getByRole('button', { name: /Gửi lựa chọn/ });
  await page.getByLabel(/Lý do/).fill('looks better');
  await submit.click(); // no pick
  await expect(page.locator('#reveal')).toBeHidden();
  await page.getByLabel(/Lý do/).fill('');
  await page.getByRole('radio', { name: 'X', exact: true }).check();
  await submit.click(); // empty reason
  await expect(page.locator('#reveal')).toBeHidden();
  await page.getByLabel(/Lý do/).fill('   \n  ');
  await submit.click(); // whitespace-only reason
  await expect(page.locator('#reveal')).toBeHidden();
  expect(t.revealRequested()).toBe(false);
});

for (const pick of ['X', 'Y', 'tie'] as const) {
  test(`after submit (${pick}) the mapping is revealed and matches what was shown`, async ({ page }) => {
    const t = trackReveal(page);
    await page.goto(pageUrl);
    const shown = await shownAs(page);
    await page.getByRole('radio', { name: pick === 'tie' ? 'Ngang nhau' : pick, exact: true }).check();
    await page.getByLabel(/Lý do/).fill('clearer hierarchy');
    await page.getByRole('button', { name: /Gửi lựa chọn/ }).click();
    await expect(page.locator('#reveal')).toBeVisible();
    expect(t.revealRequested()).toBe(true);
    const record = JSON.parse(await page.locator('#record').innerText());
    expect(record.mapping).toEqual(shown);
    expect(record.pick).toBe(pick);
    expect(record.pickedSource).toBe(pick === 'tie' ? 'tie' : shown[pick]);
    expect(record.reason).toBe('clearer hierarchy');
    expect(record.brief).toBe('landing');
    await expect(page.locator('#revealText')).toContainText(`X = ${shown.X}`);
    await expect(page.locator('#revealText')).toContainText(`Y = ${shown.Y}`);
  });
}

// Tests for qa/verify.ts steps: a pass fixture and a fail case for EACH rule.   npm run test:verify
// (named *.node-test.ts so Playwright's default testMatch, *.test.ts / *.spec.ts under qa/tests, does not pick it up)
// Text fixtures live in qa/tests/fixtures/verify/pass/. Artifacts that are gitignored in the starter (qa/iter-*, .next)
// or binary (png) are generated into a temp copy by makeProject(). Browser rules are in verify-directions.spec.ts.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { verifyBrief } from '../verify/brief';
import { verifyResearch } from '../verify/research';
import { verifyDirections } from '../verify/directions';
import { verifyContent } from '../verify/content';
import { verifyHandoff } from '../verify/handoff';
import type { StepFn } from '../verify/types';

const FX = fileURLToPath(new URL('./fixtures/verify/pass/', import.meta.url));
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const made: string[] = [];
after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

const write = (p: string, file: string, text: string) => {
  mkdirSync(dirname(join(p, file)), { recursive: true });
  writeFileSync(join(p, file), text);
};
const touch = (p: string, file: string) => write(p, file, '');
const edit = (p: string, file: string, fn: (s: string) => string) => write(p, file, fn(readFileSync(join(p, file), 'utf8')));
const URL1 = 'http://localhost:4400/';
const gatesJson = (o: { pass?: boolean; complete?: boolean; targets?: string[]; samples?: Record<string, string[]> | null } = {}) => {
  const targets = o.targets ?? [URL1];
  const samples = o.samples === undefined ? Object.fromEntries(targets.map((t) => [t, ['S1', 'S2']])) : o.samples;
  return JSON.stringify({ pass: o.pass ?? true, complete: o.complete ?? true, meta: { targets, ...(samples ? { samples } : {}) } });
};
const GATES_OK = gatesJson();

/** A project that passes every step (browser rules aside), in a temp dir. */
function makeProject(): string {
  const p = mkdtempSync(join(tmpdir(), 'verify-fx-'));
  made.push(p);
  for (const f of ['brief.md', 'brief-review.md', 'content.md']) cpSync(join(FX, f), join(p, f));
  cpSync(join(FX, 'research'), join(p, 'research'), { recursive: true });
  cpSync(join(FX, 'site'), join(p, 'site'), { recursive: true });
  for (const i of ['01', '02', '03', '04']) touch(p, `research/shots/ref-${i}/1440/full.png`);
  for (const x of ['a', 'b', 'c']) {
    cpSync(join(FX, 'directions-index.html'), join(p, `directions/${x}/index.html`));
    for (const w of [1440, 375]) touch(p, `directions/shots/${x}-index.html/${w}/full.png`);
  }
  write(p, 'qa/iter-01/gates.json', GATES_OK);
  write(p, 'site/qa-report/gates.json', GATES_OK);
  return p;
}

const run = async (step: StepFn, p: string, noBrowser = true) => step({ project: p, noBrowser });
const rulesOf = async (step: StepFn, p: string) => [...new Set((await run(step, p)).failures.map((f) => f.rule))];
async function expectFail(step: StepFn, mutate: (p: string) => void, rule: string, detail?: RegExp) {
  const p = makeProject();
  mutate(p);
  const out = await run(step, p);
  const hit = out.failures.filter((f) => f.rule === rule);
  assert.ok(hit.length, `expected rule ${rule}, got ${JSON.stringify(out.failures)}`);
  if (detail) assert.ok(hit.some((f) => detail.test(f.detail)), `detail ${detail} not in ${JSON.stringify(hit)}`);
}
async function expectPass(step: StepFn, mutate: (p: string) => void = () => {}) {
  const p = makeProject();
  mutate(p);
  assert.deepEqual((await run(step, p)).failures, []);
}

// ------------------------------------------------------------------ brief
test('brief: pass fixture passes', () => expectPass(verifyBrief));
test('brief: brief-exists fails without brief.md', () => expectFail(verifyBrief, (p) => rmSync(join(p, 'brief.md')), 'brief-exists'));
test('brief: sections fails when a heading is missing', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('## 5. Constraints', '')), 'sections', /section 5/));
test('brief: section 7 is only required when input/current-site exists', async () => {
  await expectPass(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('## 7. Current state', '')));
  await expectFail(verifyBrief, (p) => { edit(p, 'brief.md', (s) => s.replace('## 7. Current state', '')); mkdirSync(join(p, 'input/current-site'), { recursive: true }); }, 'sections', /section 7/);
});
test('brief: requirements-source fails on a blank source cell', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('| input |\n| must | Menu', '|  |\n| must | Menu')), 'requirements-source', /requirement row 1/));
test('brief: requirements-source fails when the table has no Source column', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('| Level | Requirement | Source |', '| Level | Requirement | Note |')), 'requirements-source', /no Source column/));
test('brief: page-primary-action fails for a P0 page without action or question', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('| Pre-order a cake |', '| ? |').replace('What is on the menu page', 'What is on the')), 'page-primary-action', /Home/));
test('brief: page-primary-action accepts "?" when a client question names the page', () => expectPass(verifyBrief));
test('brief: page-primary-action accepts "? (Q1)" in the cell', () =>
  expectPass(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('| ? |', '| ? (Q1) |').replace('What is on the menu page', 'Anything else'))));
test('brief: a heading satisfies at most one section (one "Questions and assumptions" heading cannot be both 11 and 12)', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('## 11. Assumptions', '## Questions and assumptions').replace('## 12. Questions for the client', '')), 'sections', /missing section 1[12]/));
test('brief: any table in section 4 without a Source column fails, even next to a good one', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief.md', (s) => s.replace('## 5. Constraints', '| Extra | Note |\n|---|---|\n| a | b |\n\n## 5. Constraints')), 'requirements-source', /no Source column/));
test('brief: a P0/P1 page whose name has no words needs an explicit Q# (a "/" page does not match any question)', async () => {
  const slash = (action: string) => (p: string) => edit(p, 'brief.md', (s) => s.replace('| `/` Home | P0 | Explain and convert | Pre-order a cake |', `| \`/\` | P0 | Explain and convert | ${action} |`));
  await expectFail(verifyBrief, slash('?'), 'page-primary-action', /Q#/);
  await expectPass(verifyBrief, slash('? (Q1)'));
});
test('brief: brief-review-exists fails without brief-review.md', () => expectFail(verifyBrief, (p) => rmSync(join(p, 'brief-review.md')), 'brief-review-exists'));
test('brief: assumption-risk fails for an unknown risk level', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief-review.md', (s) => s.replace('| med |', '| medium |')), 'assumption-risk', /medium/));
test('brief: assumption-risk fails for an empty risk cell', () =>
  expectFail(verifyBrief, (p) => edit(p, 'brief-review.md', (s) => s.replace('| low |', '|  |')), 'assumption-risk'));
test('brief: a single "none" assumption row passes', () =>
  expectPass(verifyBrief, (p) => edit(p, 'brief-review.md', (s) => s.replace(/\| A1 .*\n\| A2 .*\n/, '| none | | | | |\n'))));

// ------------------------------------------------------------------ research
test('research: pass fixture passes', () => expectPass(verifyResearch));
test('research: card-count fails with more than 12 cards', () =>
  expectFail(verifyResearch, (p) => { for (let i = 5; i <= 13; i++) cpSync(join(p, 'research/cards/C01.md'), join(p, `research/cards/C${String(i).padStart(2, '0')}.md`)); }, 'card-count', /maximum is 12/));
test('research: card-count fails with no cards', () => expectFail(verifyResearch, (p) => rmSync(join(p, 'research/cards'), { recursive: true }), 'card-count'));
test('research: out-of-industry fails with fewer than 3 tagged cards', () =>
  expectFail(verifyResearch, (p) => edit(p, 'research/cards/C04.md', (s) => s.replace('outside_industry: true', 'outside_industry: false')), 'out-of-industry', /2 card/));
test('research: out-of-industry accepts the tag form', () =>
  expectPass(verifyResearch, (p) => edit(p, 'research/cards/C04.md', (s) => s.replace('outside_industry: true', 'outside_industry: false').replace('tags: [', 'tags: [out-of-industry, '))));
test('research: card-url fails without a url', () =>
  expectFail(verifyResearch, (p) => edit(p, 'research/cards/C02.md', (s) => s.replace(/^url:.*\n/m, '')), 'card-url', /no url/));
test('research: card-image fails when the image file is missing', () =>
  expectFail(verifyResearch, (p) => rmSync(join(p, 'research/shots/ref-02/1440/full.png')), 'card-image', /do not exist|none of the listed/));
test('research: card-image fails when the card lists no screenshots', () =>
  expectFail(verifyResearch, (p) => edit(p, 'research/cards/C03.md', (s) => s.replace(/screenshots:\n.*\n/, '')), 'card-image', /no screenshots/));

// ------------------------------------------------------------------ directions (non-browser rules)
test('directions: pass fixture passes the non-browser rules and records the browser rules as skipped', async () => {
  const out = await run(verifyDirections, makeProject());
  assert.deepEqual(out.failures, []);
  assert.deepEqual(out.skipped, ['cta-first-screen', 'overflow']);
});
test('directions: direction-html fails when b/index.html is missing', () => expectFail(verifyDirections, (p) => rmSync(join(p, 'directions/b'), { recursive: true }), 'direction-html', /not found/));
test('directions: tokens-check fails when a required token is missing', () =>
  expectFail(verifyDirections, (p) => edit(p, 'directions/c/index.html', (s) => s.replace('--color-focus: #05f;', '')), 'tokens-check', /missing --color-focus/));
test('directions: tokens-check fails without a <style id="tokens"> block', () =>
  expectFail(verifyDirections, (p) => edit(p, 'directions/a/index.html', (s) => s.replace('id="tokens"', '')), 'tokens-check', /exactly one/));
test('directions: screenshots fails when a 375 image is missing', () =>
  expectFail(verifyDirections, (p) => rmSync(join(p, 'directions/shots/a-index.html/375/full.png')), 'screenshots', /375/));
test('directions: screenshots fails when a 1440 image is missing', () =>
  expectFail(verifyDirections, (p) => rmSync(join(p, 'directions/shots/c-index.html/1440/full.png')), 'screenshots', /1440/));

// ------------------------------------------------------------------ content
const noSamples = (s: string) => s.replace(/## Sample values to replace[\s\S]*?(?=## Voice)/, '').replace(/ \[SAMPLE S\d+\]/g, '');
test('content: pass fixture passes', () => expectPass(verifyContent));
test('content: content-exists fails with only content.draft.md', () =>
  expectFail(verifyContent, (p) => { cpSync(join(p, 'content.md'), join(p, 'content.draft.md')); rmSync(join(p, 'content.md')); }, 'content-exists', /draft/));
test('content: page-covered fails when an in-scope page has no section', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('## `/menu` Menu (P1)', '## Opening hours')), 'page-covered', /Menu/));
test('content: page-covered matches Vietnamese scope cells (có, ✓) by backticked route; heading may differ in punctuation', async () => {
  for (const yes of ['có', '✓', 'có (giả định A1)', 'Có; trang 1']) {
    await expectPass(verifyContent, (p) => {
      edit(p, 'brief.md', (s) => s.replace('| `/menu` Menu | P1 | Show prices | ? | Menu list | yes |', `| \`/orders\` Danh sách đơn (bảng, bộ lọc) | P1 | x | ? (Q1) | List | ${yes} |`));
      edit(p, 'content.md', (s) => s.replace('## `/menu` Menu (P1) — primary action: pick a cake', '## `/orders` Danh sách đơn (P1) — hành động chính: lọc; sắp xếp, chọn'));
    });
  }
});
test('content: page-covered fails for a Vietnamese in-scope page (có) whose route is not in any heading', () =>
  expectFail(verifyContent, (p) => {
    edit(p, 'brief.md', (s) => s.replace('| `/menu` Menu | P1 | Show prices | ? | Menu list | yes |', '| `/orders` Danh sách đơn | P1 | x | ? (Q1) | List | có |'));
  }, 'page-covered', /orders/));
test('content: page-covered does not match "/" inside another route', () =>
  expectFail(verifyContent, (p) => {
    edit(p, 'brief.md', (s) => s.replace('| `/menu` Menu | P1 |', '| `/` Home2 | P1 |'));
    edit(p, 'content.md', (s) => s.replace('## `/` Home (P0)', '## `/shop` Shop (P0)').replace('## `/menu` Menu (P1)', '## `/shop/menu` Menu (P1)'));
  }, 'page-covered', /\//));
test('content: page-sections fails when a page has no ### sections', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace(/### Menu list[\s\S]*?(?=## Image plan)/, '')), 'page-sections'));
test('content: section-copy fails for a section without copy', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace(/- Headline: Cakes and prices\n- Content:.*\n/, '- Headline: TBD\n- Content: —\n')), 'section-copy', /Menu list/));
test('content: no-template-braces fails on a leftover {{', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('Fresh cakes', '{{headline}}')), 'no-template-braces', /line \d+/));
test('content: sample-table fails when a marker has no id', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('[SAMPLE S2]', '[SAMPLE]')), 'sample-table', /must name its table row/));
test('content: sample-table fails when the value is not quoted (long line with "500+")', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('- Stat: "120 cakes baked this week" [SAMPLE S2]', '- Stat: trusted by 500+ bakeries across the region [SAMPLE S2]')), 'sample-table', /quote the sample value/));
test('content: sample-table fails when the quoted value only has the table value as a prefix ("Dr. Lan")', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('- Quote: "Best sourdough in town" [SAMPLE S1]', '- Quote: "Dr. Best sourdough in town" [SAMPLE S1]')), 'sample-table', /differs from the table value of S1/));
test('content: sample-table fails on a near-number (120 vs 1200)', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('"120 cakes baked this week" [SAMPLE S2]', '"1200 cakes baked this week" [SAMPLE S2]')), 'sample-table', /differs from the table value of S2/));
test('content: sample-table accepts case, whitespace and quote differences', () =>
  expectPass(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('- Quote: "Best sourdough in town" [SAMPLE S1]', '- Quote: “best  Sourdough in town” [SAMPLE S1]'))));
test('content: sample-table fails for an unknown id', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('[SAMPLE S2]', '[SAMPLE S9]')), 'sample-table', /no row S9/));
test('content: sample-table fails when a table row is never used', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('| S2 |', '| S3 | Home · Footer | "Open since 1999" | stat | Real year |\n| S2 |')), 'sample-table', /row S3/));
test('content: sample-table fails when the table has no ID column', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('| ID | Location', '| # | Location')), 'sample-table', /no ID column/));
test('content: sample-table fails on a duplicate id', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace('| S2 |', '| S1 |')), 'sample-table', /more than one row/));
test('content: sample-table fails when there is no table at all', () =>
  expectFail(verifyContent, (p) => edit(p, 'content.md', (s) => s.replace(/## Sample values to replace[\s\S]*?(?=## Voice)/, '')), 'sample-table', /no "Sample values/));
test('content: no marker and no table passes', () => expectPass(verifyContent, (p) => edit(p, 'content.md', noSamples)));

// ------------------------------------------------------------------ handoff
test('handoff: pass fixture passes', () => expectPass(verifyHandoff));
test('handoff: site-readme fails without README.md', () => expectFail(verifyHandoff, (p) => rmSync(join(p, 'site/README.md')), 'site-readme'));
test('handoff: sample-table fails when the README does not open with the sample table', () =>
  expectFail(verifyHandoff, (p) => edit(p, 'site/README.md', (s) => '## Run\n`npm run dev`\n\n' + s.replace('# fixture-shop site\n\n', '')), 'sample-table', /must open with/));
test('handoff: sample-table fails when the table has no ID column', () =>
  expectFail(verifyHandoff, (p) => edit(p, 'site/README.md', (s) => s.replace('| ID |', '| # |')), 'sample-table', /no ID column/));
test('handoff: sample-ids fails when the site has an id missing from the table', () =>
  expectFail(verifyHandoff, (p) => write(p, 'qa/iter-01/gates.json', gatesJson({ samples: { [URL1]: ['S1', 'S2', 'S3'] } })), 'sample-ids', /missing from the sample table: S3/));
test('handoff: sample-ids fails when the table has an id that is not on the site', () =>
  expectFail(verifyHandoff, (p) => write(p, 'qa/iter-01/gates.json', gatesJson({ samples: { [URL1]: ['S1'] } })), 'sample-ids', /not on the site.*S2/));
test('handoff: sample-ids takes the union over pages and states (distinct ids, not element counts)', () =>
  expectPass(verifyHandoff, (p) => {
    write(p, 'qa/iter-01/gates.json', gatesJson({ targets: [URL1, `${URL1}?state=x`], samples: { [URL1]: ['S1'], [`${URL1}?state=x`]: ['S1', 'S2'] } }));
  }));
test('handoff: sample-ids fails for a gates.json without meta.samples', () =>
  expectFail(verifyHandoff, (p) => write(p, 'qa/iter-01/gates.json', gatesJson({ samples: null })), 'sample-ids', /rerun gates \(v2 records sample ids\)/));
test('handoff: sample-ids fails for an empty data-sample attribute', () =>
  expectFail(verifyHandoff, (p) => write(p, 'qa/iter-01/gates.json', gatesJson({ samples: { [URL1]: ['', 'S1', 'S2'] } })), 'sample-ids', /not a sample id/));
test('handoff: a "none" table with no data-sample ids passes', () =>
  expectPass(verifyHandoff, (p) => {
    edit(p, 'site/README.md', (s) => s.replace(/\| S1 \|.*\n\| S2 \|.*\n/, '| none | | | |\n'));
    write(p, 'qa/iter-01/gates.json', gatesJson({ samples: { [URL1]: [] } }));
    write(p, 'site/qa-report/gates.json', GATES_OK);
  }));
test('handoff: gates-final fails when the latest gates.json does not pass', () =>
  expectFail(verifyHandoff, (p) => write(p, 'qa/iter-02/gates.json', gatesJson({ pass: false })), 'gates-final', /pass is not true/));
test('handoff: gates-final fails on an incomplete (partial) run', () =>
  expectFail(verifyHandoff, (p) => write(p, 'qa/iter-01/gates.json', gatesJson({ complete: false })), 'gates-final', /incomplete/));
test('handoff: gates-final judges the latest iteration of a page only (iter-01 failed, iter-02 passes)', () =>
  expectPass(verifyHandoff, (p) => { write(p, 'qa/iter-01/gates.json', gatesJson({ pass: false })); write(p, 'qa/iter-02/gates.json', GATES_OK); }));
test('handoff: gates-final fails when no gates.json exists', () => expectFail(verifyHandoff, (p) => rmSync(join(p, 'qa'), { recursive: true }), 'gates-final', /no qa/));
test('handoff: flat iterations are keyed by page (pathname of meta.targets), not by number alone', async () => {
  const home = 'http://localhost:4400/';
  const prod = 'http://localhost:4400/products/barrier-serum';
  const flat = (oldPass: boolean, newPass: boolean) => (p: string) => {
    write(p, 'qa/iter-01/gates.json', gatesJson({ targets: [prod, `${prod}?state=out-of-stock`], pass: oldPass }));
    write(p, 'qa/iter-02/gates.json', gatesJson({ targets: [home], pass: newPass }));
  };
  // older iter-01 (a different page) fails and is its page's latest → must fail even though the newest iter passes
  await expectFail(verifyHandoff, flat(false, true), 'gates-final', /pass is not true/);
  // a later passing iteration of the same page supersedes the failing one
  await expectPass(verifyHandoff, (p) => { flat(false, true)(p); write(p, 'qa/iter-03/gates.json', gatesJson({ targets: [`${prod}?state=default`, `${prod}?state=x`], pass: true })); });
  await expectPass(verifyHandoff, flat(true, true));
});
test('handoff: gates-final checks every page in the per-page layout (qa/iter-NN/<page>/gates.json)', async () => {
  const mutate = (bad: boolean) => (p: string) => {
    rmSync(join(p, 'qa/iter-01/gates.json'));
    write(p, 'qa/iter-01/home/gates.json', GATES_OK);
    write(p, 'qa/iter-01/menu/gates.json', gatesJson({ pass: false }));
    write(p, 'qa/iter-02/menu/gates.json', bad ? gatesJson({ pass: false }) : GATES_OK);
  };
  await expectPass(verifyHandoff, mutate(false));
  await expectFail(verifyHandoff, mutate(true), 'gates-final', /pass is not true/);
});
test('handoff: a stray file named iter-NN is a clear failure, not a crash', () =>
  expectFail(verifyHandoff, (p) => write(p, 'qa/iter-05', 'oops'), 'gates-final', /is a file, not an iteration directory/));
test('handoff: qa-report fails when site/qa-report has no gates.json', () => expectFail(verifyHandoff, (p) => rmSync(join(p, 'site/qa-report'), { recursive: true }), 'qa-report', /no gates.json/));
test('handoff: qa-report fails when the copied report does not pass', () =>
  expectFail(verifyHandoff, (p) => write(p, 'site/qa-report/gates.json', gatesJson({ pass: false })), 'qa-report', /pass is not true/));

// ------------------------------------------------------------------ CLI: output shape and exit codes
const cli = (...args: string[]) => spawnSync('node', ['--import', 'tsx', 'qa/verify.ts', ...args], { cwd: ROOT, encoding: 'utf8' });
test('cli: pass → exit 0 and JSON {step, pass:true, failures:[]}', () => {
  const r = cli('research', '--project', makeProject());
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { step: 'research', pass: true, failures: [] });
});
test('cli: fail → exit 1, failures carry rule/file/detail, --out writes the same JSON', () => {
  const p = makeProject();
  rmSync(join(p, 'brief-review.md'));
  const out = join(p, 'out', 'r.json');
  const r = cli('brief', '--project', p, '--out', out);
  assert.equal(r.status, 1);
  const j = JSON.parse(r.stdout);
  assert.equal(j.pass, false);
  assert.deepEqual(Object.keys(j.failures[0]).sort(), ['detail', 'file', 'rule']);
  assert.deepEqual(JSON.parse(readFileSync(out, 'utf8')), j);
});
test('cli: --no-browser makes directions a partial run (exit 1) unless --allow-partial (exit 0)', () => {
  const p = makeProject();
  const a = cli('directions', '--project', p, '--no-browser');
  assert.equal(a.status, 1);
  assert.deepEqual(JSON.parse(a.stdout).skipped, ['cta-first-screen', 'overflow']);
  const b = cli('directions', '--project', p, '--no-browser', '--allow-partial');
  assert.equal(b.status, 0);
  assert.equal(JSON.parse(b.stdout).pass, true);
});
test('cli: --project and --out resolve against INIT_CWD (where npm was run), not the script dir', () => {
  const base = mkdtempSync(join(tmpdir(), 'verify-cwd-'));
  made.push(base);
  const go = () => spawnSync('node', ['--import', 'tsx', 'qa/verify.ts', 'research', '--project', 'proj', '--out', 'o/r.json'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, INIT_CWD: base } });
  assert.equal(go().status, 2, 'proj does not exist under INIT_CWD');
  cpSync(makeProject(), join(base, 'proj'), { recursive: true });
  const ok = go();
  assert.equal(ok.status, 0, ok.stderr);
  assert.equal(JSON.parse(readFileSync(join(base, 'o/r.json'), 'utf8')).pass, true);
});
test('cli: usage errors exit 2', () => {
  assert.equal(cli().status, 2);
  assert.equal(cli('nope', '--project', '.').status, 2);
  assert.equal(cli('brief').status, 2);
  assert.equal(cli('brief', '--project', '/definitely/not/here').status, 2);
});

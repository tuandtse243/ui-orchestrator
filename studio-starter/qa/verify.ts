/**
 * Per-step mechanical verification of a /design project.
 *
 *   node --import tsx qa/verify.ts <step> --project <path-to-projects/slug> [--out result.json] [--no-browser] [--allow-partial]
 *
 * steps: brief | research | directions | content | handoff   (rules: see qa/verify/<step>.ts)
 * stdout: { step, pass, failures: [{ rule, file, detail }], skipped? }   (also written to --out)
 * exit:   0 pass · 1 fail · 2 usage error
 * --no-browser   directions only: skip the rules that need Chromium (cta-first-screen, overflow); they are listed in
 *                `skipped` and `pass` is false unless --allow-partial (same semantics as gates.ts --only / --allow-partial)
 */
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs, str } from './lib/common';
import { verifyBrief } from './verify/brief';
import { verifyContent } from './verify/content';
import { verifyDirections } from './verify/directions';
import { verifyHandoff } from './verify/handoff';
import { verifyResearch } from './verify/research';
import { STEPS, type Failure, type StepFn, type StepName } from './verify/types';

const IMPLS: Record<StepName, StepFn> = {
  brief: verifyBrief,
  research: verifyResearch,
  directions: verifyDirections,
  content: verifyContent,
  handoff: verifyHandoff,
};

function usage(msg?: string): never {
  if (msg) console.error(`verify: ${msg}`);
  console.error(`usage: node --import tsx qa/verify.ts <${STEPS.join('|')}> --project <path> [--out file.json] [--no-browser] [--allow-partial]`);
  process.exit(2);
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const pos = (Array.isArray(args._) ? args._ : args._ ? [String(args._)] : []) as string[];
  if (args.help || args.h) usage();
  const step = pos[0] as StepName | undefined;
  if (!step || !(STEPS as readonly string[]).includes(step)) usage(step ? `unknown step "${step}"` : 'missing step');
  if (pos.length > 1) usage(`unexpected argument "${pos[1]}"`);
  const projectArg = str(args.project);
  if (!projectArg) usage('--project <path> is required');
  // npm runs scripts from the package dir; INIT_CWD is where the user typed the command
  const base = process.env.INIT_CWD ?? process.cwd();
  const project = resolve(base, projectArg);
  try {
    if (!statSync(project).isDirectory()) usage(`${project} is not a directory`);
  } catch {
    usage(`project directory not found: ${project}`);
  }
  const allowPartial = args['allow-partial'] === true;
  const noBrowser = args.browser === false;

  let out: { failures: Failure[]; skipped?: string[] };
  try {
    out = await IMPLS[step]({ project, noBrowser });
  } catch (e) {
    console.error(`verify: ${step} crashed: ${(e as Error).message}`);
    process.exit(2);
  }
  const skipped = out.skipped ?? [];
  const pass = out.failures.length === 0 && (skipped.length === 0 || allowPartial);
  const result = {
    step,
    pass,
    failures: out.failures,
    ...(skipped.length ? { skipped, partialAllowed: allowPartial } : {}),
  };
  const json = JSON.stringify(result, null, 2);
  const outFile = str(args.out);
  if (outFile) {
    const outAbs = resolve(base, outFile);
    mkdirSync(dirname(outAbs), { recursive: true });
    writeFileSync(outAbs, json);
  }
  console.log(json);
  for (const f of out.failures) console.error(`FAIL  ${f.rule}  ${f.file}  ${f.detail}`);
  if (skipped.length) console.error(`SKIP  ${skipped.join(', ')}${allowPartial ? ' (--allow-partial)' : ' (pass --allow-partial to accept a partial run)'}`);
  console.error(`${pass ? 'PASS' : 'FAIL'}  verify ${step} (${out.failures.length} failure(s))`);
  process.exit(pass ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});

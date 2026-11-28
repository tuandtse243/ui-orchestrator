/** Shared types for qa/verify.ts and the step implementations in qa/verify/<step>.ts. */

export interface Failure {
  /** Short rule id, e.g. `requirements-source`. */
  rule: string;
  /** File the failure is about, relative to the project directory when possible. */
  file: string;
  detail: string;
}

export interface VerifyContext {
  /** Absolute path of projects/<slug>. */
  project: string;
  /** `--no-browser`: skip the rules that need Chromium (recorded as skipped, not as passed). */
  noBrowser: boolean;
}

export interface StepOutput {
  failures: Failure[];
  /** Rules that were not evaluated (e.g. browser rules under --no-browser). Makes `pass` false unless --allow-partial. */
  skipped?: string[];
}

export type StepFn = (ctx: VerifyContext) => StepOutput | Promise<StepOutput>;

export const STEPS = ['brief', 'research', 'directions', 'content', 'handoff'] as const;
export type StepName = (typeof STEPS)[number];

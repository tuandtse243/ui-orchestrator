/**
 * Token file tool.
 *   tsx scripts/tokens.ts check <file>   validate a token file against FORMAT.md
 *   tsx scripts/tokens.ts use <file>     validate, then copy it to styles/tokens/tokens.css
 */
import { readFileSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const REQUIRED_TOKENS = [
  // color
  'color-bg', 'color-surface', 'color-surface-raised', 'color-text', 'color-text-muted',
  'color-border', 'color-accent', 'color-accent-hover', 'color-accent-contrast', 'color-focus',
  'color-danger', 'color-success', 'color-warning', 'color-overlay',
  // font
  'font-display', 'font-body', 'font-mono',
  'font-weight-regular', 'font-weight-medium', 'font-weight-bold',
  // type scale
  'text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl',
  'leading-tight', 'leading-normal', 'tracking-tight', 'tracking-normal',
  // spacing
  'space-1', 'space-2', 'space-3', 'space-4', 'space-5', 'space-6', 'space-7', 'space-8', 'space-9', 'space-10',
  'container-max',
  // radius
  'radius-sm', 'radius-md', 'radius-lg', 'radius-full',
  // elevation
  'shadow-sm', 'shadow-md', 'focus-ring-width',
  // motion
  'duration-fast', 'duration-base', 'duration-slow', 'ease-standard', 'ease-emphasized',
] as const;

export function checkTokenFile(css: string): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rest = body.replace(/^\s*(@import\s+url\([^)]*\)\s*;\s*)*/, '');
  const m = rest.match(/^\s*:root\s*\{([^{}]*)\}\s*$/);
  if (!m) {
    errors.push('file must contain exactly one `:root { ... }` block (optionally preceded by @import url(...) font lines) and nothing else');
    return { errors, warnings };
  }
  const declared = new Map<string, string>();
  for (const decl of m[1].split(';')) {
    const d = decl.trim();
    if (!d) continue;
    const dm = d.match(/^--([a-z0-9-]+)\s*:\s*([\s\S]+)$/);
    if (!dm) { errors.push(`not a custom property declaration: "${d}"`); continue; }
    if (declared.has(dm[1])) warnings.push(`--${dm[1]} declared twice`);
    declared.set(dm[1], dm[2].trim());
  }
  for (const name of REQUIRED_TOKENS) if (!declared.has(name)) errors.push(`missing --${name}`);
  for (const name of declared.keys()) {
    if (!(REQUIRED_TOKENS as readonly string[]).includes(name) && !name.startsWith('x-')) {
      warnings.push(`unknown token --${name} (extra tokens must be prefixed --x-)`);
    }
  }
  for (const [name, value] of declared) {
    for (const ref of value.matchAll(/var\(--([a-z0-9-]+)/g)) {
      if (!declared.has(ref[1])) errors.push(`--${name} references undefined --${ref[1]}`);
    }
  }
  return { errors, warnings };
}

function main() {
  const [cmd, file] = process.argv.slice(2);
  if (!['check', 'use'].includes(cmd ?? '') || !file) {
    console.error('usage: tsx scripts/tokens.ts <check|use> <token-file.css>');
    process.exit(2);
  }
  const src = resolve(file);
  const { errors, warnings } = checkTokenFile(readFileSync(src, 'utf8'));
  for (const w of warnings) console.warn(`warn: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);
  if (errors.length) process.exit(1);
  console.log(`ok: ${src} has all ${REQUIRED_TOKENS.length} required tokens`);
  if (cmd === 'use') {
    const dest = resolve('styles/tokens/tokens.css');
    if (src !== dest) copyFileSync(src, dest);
    console.log(`copied to ${dest}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('tokens.ts')) main();

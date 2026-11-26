/**
 * Token lint — no hard-coded colors or font sizes outside the token file.
 *
 *   tsx scripts/lint-tokens.ts [path ...] [--ignore SUBSTR ...]
 *
 * Scans `*.scss` / `*.module.scss` (declarations) and `*.tsx` (inline `style={{ … }}` objects) under the
 * given paths (default: `.`). Prints `file:line:col  message` per violation and exits 1 if any.
 *
 * Flagged:
 *   - a color literal (hex, rgb()/hsl()/hwb()/lab()/lch()/oklab()/oklch()/color(), CSS named color) in a
 *     color-bearing property (color, background*, border*, outline*, fill, stroke, *shadow, caret/accent/
 *     column-rule/text-decoration color) or in a local custom property;
 *   - a font size written as a number with a unit (px, rem, em, pt, %, vw…) or a bare number (tsx) in
 *     `font-size` / `font` / `fontSize`.
 * Allowed: `0`, `inherit`, `initial`, `unset`, `currentColor`, `transparent`, `none`, `var(--…)`, SCSS
 * variables and anything that only combines those (e.g. `calc(var(--text-lg) * 1.2)`).
 *
 * Skipped by default: node_modules, .next, styles/tokens/ (the token source), and test fixture folders
 * (`__fixtures__`, `__fixtures`, `%5F%5Ffixtures`) whose raw values are intentional.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

export interface Violation {
  file: string;
  line: number;
  col: number;
  message: string;
}

const DEFAULT_IGNORES = [
  `${sep}node_modules${sep}`,
  `${sep}.next${sep}`,
  `${sep}styles${sep}tokens${sep}`,
  `${sep}__fixtures__${sep}`,
  `${sep}__fixtures${sep}`,
  `${sep}%5F%5Ffixtures${sep}`,
  `${sep}qa${sep}output${sep}`,
];

// CSS named colors (CSS Color 4), minus the allowed keywords.
const NAMED_COLORS = new Set(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown ' +
    'burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan ' +
    'darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred ' +
    'darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink ' +
    'deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold ' +
    'goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush ' +
    'lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey ' +
    'lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime ' +
    'limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen ' +
    'mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin ' +
    'navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise ' +
    'palevioletred papayawhip peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown ' +
    'salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen ' +
    'steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'
  ).split(' '),
);

const COLOR_PROP =
  /^(color|background(-color|-image)?|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline(-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|column-rule(-color)?|text-decoration(-color)?|text-emphasis(-color)?|scrollbar-color|--[\w-]+)$/i;
const FONT_SIZE_PROP = /^(font-size|font)$/i;
const COLOR_FN = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const HEX = /#[0-9a-f]{3,8}\b/i;
const LENGTH = /(^|[\s(,/])-?\d*\.?\d+(px|rem|em|pt|pc|%|vw|vh|vmin|vmax|ch|ex|cm|mm|in|q)\b/i;

/** Remove `var(--x)` names, SCSS `$vars`, interpolation and quoted strings so they are never matched. */
function neutralize(value: string): string {
  return value
    .replace(/(['"])(?:\\.|(?!\1).)*\1/g, ' ')
    .replace(/#\{[^}]*\}/g, ' ')
    .replace(/--[\w-]+/g, ' ')
    .replace(/\$[\w-]+/g, ' ');
}

export function checkValue(prop: string, rawValue: string, numericIsSize = false): string | null {
  const value = neutralize(rawValue);
  if (COLOR_PROP.test(prop)) {
    const hex = value.match(HEX);
    if (hex) return `hard-coded color ${hex[0]} in \`${prop}\` — use a --color-* token`;
    const fn = value.match(COLOR_FN);
    if (fn) return `hard-coded color ${fn[1]}() in \`${prop}\` — use a --color-* token`;
    for (const word of value.toLowerCase().match(/[a-z]+/g) ?? []) {
      if (NAMED_COLORS.has(word)) return `hard-coded color "${word}" in \`${prop}\` — use a --color-* token`;
    }
  }
  if (FONT_SIZE_PROP.test(prop)) {
    const len = value.match(LENGTH);
    if (len) return `hard-coded font size "${len[0].trim()}" in \`${prop}\` — use a --text-* token`;
    if (numericIsSize && /^\s*-?\d*\.?\d+\s*$/.test(value) && Number(value) !== 0) {
      return `hard-coded font size ${value.trim()} in \`${prop}\` — use a --text-* token`;
    }
  }
  return null;
}

function lineCol(text: string, index: number): { line: number; col: number } {
  const before = text.slice(0, index);
  const line = before.split('\n').length;
  return { line, col: index - before.lastIndexOf('\n') };
}

/** Blank out comments, keeping offsets (and so line numbers) intact. */
function stripComments(text: string, lineComments: boolean): string {
  const blank = (m: string) => m.replace(/[^\n]/g, ' ');
  let out = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (lineComments) out = out.replace(/(^|[^:])\/\/[^\n]*/g, (m, pre: string) => pre + blank(m.slice(pre.length)));
  return out;
}

export function lintScss(file: string, text: string): Violation[] {
  const src = stripComments(text, true);
  const out: Violation[] = [];
  // A declaration is `prop: value` ending in `;` or `}` with no `{` inside (so `a:hover {` never matches).
  const decl = /(^|[;{}\s])(--[\w-]+|[a-zA-Z-]+)\s*:\s*([^;{}]+?)\s*(?=[;}])/g;
  for (const m of src.matchAll(decl)) {
    const [, pre, prop, value] = m;
    const msg = checkValue(prop, value);
    if (!msg) continue;
    const at = (m.index ?? 0) + pre.length;
    out.push({ file, ...lineCol(text, at), message: msg });
  }
  return out;
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export function lintTsx(file: string, text: string): Violation[] {
  const src = stripComments(text, true);
  const out: Violation[] = [];
  for (const block of src.matchAll(/style=\{\{([\s\S]*?)\}\}/g)) {
    const base = (block.index ?? 0) + 'style={{'.length;
    for (const m of block[1].matchAll(/(['"]?)([\w-]+)\1\s*:\s*([^,]+?)\s*(?=,|$)/g)) {
      const prop = kebab(m[2]);
      const value = m[3].replace(/^[`'"]|[`'"]$/g, '').replace(/\$\{[^}]*\}/g, ' ');
      const msg = checkValue(prop, value, true);
      if (!msg) continue;
      out.push({ file, ...lineCol(text, base + (m.index ?? 0)), message: `inline style: ${msg}` });
    }
  }
  return out;
}

function walk(path: string, ignores: string[], files: string[], root: string) {
  // Ignores apply below the path given on the command line, so `lint:tokens <fixture dir>` still lints it.
  const below = `${sep}${relative(root, resolve(path))}${sep}`;
  if (ignores.some((i) => below.includes(i))) return;
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const e of readdirSync(path)) walk(join(path, e), ignores, files, root);
  } else if (/\.(scss|tsx)$/.test(path)) {
    files.push(path);
  }
}

export function lintPaths(paths: string[], extraIgnores: string[] = []): Violation[] {
  const ignores = [...DEFAULT_IGNORES, ...extraIgnores];
  const files: string[] = [];
  for (const p of paths) {
    // An explicitly named file or folder is always linted, even inside an ignored folder.
    if (statSync(p).isFile()) files.push(p);
    else walk(p, ignores, files, resolve(p));
  }
  const out: Violation[] = [];
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    out.push(...(f.endsWith('.tsx') ? lintTsx(f, text) : lintScss(f, text)));
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const paths: string[] = [];
  const ignores: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--ignore') ignores.push(args[++i]);
    else if (args[i] === '--help' || args[i] === '-h') {
      console.log('usage: npm run lint:tokens -- [path ...] [--ignore SUBSTR ...]');
      process.exit(0);
    } else paths.push(args[i]);
  }
  if (!paths.length) paths.push('.');
  const violations = lintPaths(paths, ignores);
  for (const v of violations) console.log(`${relative(process.cwd(), v.file)}:${v.line}:${v.col}  ${v.message}`);
  if (violations.length) {
    console.error(`\nlint:tokens — ${violations.length} hard-coded value(s). Move them into styles/tokens/tokens.css.`);
    process.exit(1);
  }
  console.log('lint:tokens — ok, no hard-coded colors or font sizes outside styles/tokens/');
}

if (process.argv[1]?.endsWith('lint-tokens.ts')) main();

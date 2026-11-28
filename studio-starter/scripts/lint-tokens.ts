/**
 * Token lint — no hard-coded colors or font sizes outside the token file.
 *
 *   tsx scripts/lint-tokens.ts [path ...] [--ignore SUBSTR ...]
 *
 * Scans, under the given paths (default `.`):
 *   - `*.scss`, `*.css` (incl. `*.module.*`): declarations, SCSS `$variables` and maps;
 *   - `*.tsx`: every object-literal style entry (`{ color: '#333' }`, inline or not) and JSX attributes
 *     (`fill=`, `stroke=`, `color=`, `stopColor=`, `fontSize=` …);
 *   - `*.html`/`*.htm`: `<style>` blocks other than `<style id="tokens">`, inline `style="…"` and SVG attributes.
 * Prints `file:line:col  message` per violation and exits 1 if any.
 *
 * Flagged:
 *   - a color literal (hex, rgb()/hsl()/hwb()/lab()/lch()/oklab()/oklch()/color(), CSS named color) in a
 *     color-bearing property (color, background*, border*, outline*, fill, stroke, *shadow, filter, stop/flood/
 *     lighting-color, -webkit-text-fill/stroke-color, caret/accent/column-rule/text-decoration color…), in a local
 *     custom property or in an SCSS variable/map;
 *   - a font size with a unit (px, rem, em, pt, %, vw…) or a bare number (tsx/attributes) in `font-size`/`font`,
 *     directly or through a local custom property / SCSS variable that holds such a length.
 * Allowed: `0`, `inherit`, `initial`, `unset`, `currentColor`, `transparent`, `none`, `var(--…)` of tokens,
 * `url(…)` (image refs, `url(#gradient)`), and anything combining those (e.g. `calc(var(--text-lg) * 1.2)`).
 *
 * Skipped by default: node_modules, .next, styles/tokens/ (the token source), qa/output and test fixture folders
 * (`__fixtures__`, `__fixtures`, `%5F%5Ffixtures`) — unless such a folder or file is passed explicitly.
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
  `${sep}qa${sep}tests${sep}fixtures${sep}`, // test fixtures hard-code px on purpose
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

const COLOR_PROP = new RegExp(
  '^(' +
    [
      'color',
      'background(-color|-image)?',
      'border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?',
      'outline(-color)?',
      'fill',
      'stroke',
      'box-shadow',
      'text-shadow',
      '(backdrop-)?filter',
      'stop-color',
      'flood-color',
      'lighting-color',
      '-webkit-text-fill-color',
      '-webkit-text-stroke(-color)?',
      'caret-color',
      'accent-color',
      'column-rule(-color)?',
      'text-decoration(-color)?',
      'text-emphasis(-color)?',
      'scrollbar-color',
      '--[\\w-]+', // local custom property
      '\\$[\\w-]+', // SCSS variable / map
    ].join('|') +
    ')$',
  'i',
);
const FONT_SIZE_PROP = /^(font-size|font)$/i;
const COLOR_FN = /(^|[^\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const HEX = /#[0-9a-f]{3,8}\b/i;
const LENGTH = /(^|[\s(,/])-?\d*\.?\d+(px|rem|em|pt|pc|%|vw|vh|vmin|vmax|ch|ex|cm|mm|in|q)\b/i;

/** Local variables that hold a font-size-like length: `--x-size: 18px`, `$fs: 1.2rem` (name → where). */
export type LengthVars = Map<string, string>;

/** Remove `url(…)`, quoted strings, interpolation, `var(--x)` names and `$vars` so they are never matched. */
function neutralize(value: string): string {
  return value
    .replace(/url\([^)]*\)/gi, ' ')
    .replace(/(['"])(?:\\.|(?!\1).)*\1/g, ' ')
    .replace(/#\{[^}]*\}/g, ' ')
    .replace(/--[\w-]+/g, ' ')
    .replace(/\$[\w-]+/g, ' ');
}

export function checkValue(prop: string, rawValue: string, numericIsSize = false, lengthVars?: LengthVars): string | null {
  const value = neutralize(rawValue);
  if (COLOR_PROP.test(prop)) {
    const hex = value.match(HEX);
    if (hex) return `hard-coded color ${hex[0]} in \`${prop}\` — use a --color-* token`;
    const fn = value.match(COLOR_FN);
    if (fn) return `hard-coded color ${fn[2]}() in \`${prop}\` — use a --color-* token`;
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
    for (const ref of rawValue.match(/--[\w-]+|\$[\w-]+/g) ?? []) {
      const def = lengthVars?.get(ref);
      if (def) return `font size via local ${ref} (= ${def}) in \`${prop}\` — use a --text-* token`;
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

// A declaration is `prop: value` ending in `;` or `}` with no `{` inside (so `a:hover {` never matches).
// SCSS maps `$m: (a: #f00, b: #0f0);` are one declaration whose value is the whole map.
const DECL = /(^|[;{}\s(,])(--[\w-]+|\$[\w-]+|-?[a-zA-Z][\w-]*)\s*:\s*([^;{}]+?)\s*(?=[;}]|$)/g;

/** Collect local custom properties / SCSS variables whose value is a plain length (candidate font sizes). */
export function collectLengthVars(src: string, into: LengthVars = new Map()): LengthVars {
  for (const m of src.matchAll(DECL)) {
    const [, , name, value] = m;
    if (!/^(--|\$)/.test(name)) continue;
    if (LENGTH.test(neutralize(value))) into.set(name, value.trim());
  }
  return into;
}

/** Lint CSS/SCSS `text` (a slice of `full` starting at `offset`, for line numbers). */
export function lintCss(
  file: string,
  text: string,
  opts: { scss?: boolean; offset?: number; full?: string; lengthVars?: LengthVars } = {},
): Violation[] {
  const { offset = 0, full = text } = opts;
  const src = stripComments(text, opts.scss ?? true);
  const lengthVars = opts.lengthVars ?? collectLengthVars(src);
  const out: Violation[] = [];
  for (const m of src.matchAll(DECL)) {
    const [, pre, prop, value] = m;
    const msg = checkValue(prop, value, false, lengthVars);
    if (!msg) continue;
    out.push({ file, ...lineCol(full, offset + (m.index ?? 0) + pre.length), message: msg });
  }
  return out;
}

/** Back-compat alias. */
export const lintScss = (file: string, text: string) => lintCss(file, text, { scss: true });

const kebab = (s: string) => (s.startsWith('--') ? s : s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
const ALLOWED_ATTR = /^(none|currentcolor|transparent|inherit|url\(.*\))$/i;
const SVG_ATTRS = 'fill|stroke|color|stop-?[cC]olor|flood-?[cC]olor|lighting-?[cC]olor|font-?[sS]ize';

function lintAttributes(file: string, src: string, full: string, offset: number, label: string): Violation[] {
  const out: Violation[] = [];
  const re = new RegExp(`(\\s)(${SVG_ATTRS})\\s*=\\s*(?:\\{\\s*)?(?:(["'\`])([^"'\`]*)\\3|(-?\\d*\\.?\\d+)(?=\\s*\\}))`, 'g');
  for (const m of src.matchAll(re)) {
    const prop = kebab(m[2]);
    const value = (m[4] ?? m[5] ?? '').trim();
    if (!value || ALLOWED_ATTR.test(value) || value.includes('var(--')) continue;
    const msg = checkValue(prop, value, true);
    if (!msg) continue;
    out.push({ file, ...lineCol(full, offset + (m.index ?? 0) + m[1].length), message: `${label}: ${msg}` });
  }
  return out;
}

export function lintTsx(file: string, text: string): Violation[] {
  const src = stripComments(text, true);
  const out: Violation[] = [];
  // Every object-literal entry `key: 'literal'` / `key: 123` whose key is a color or font-size property —
  // catches inline `style={{…}}` and style objects declared elsewhere (`const s = { color: '#333' }`).
  const entry = /([{,]\s*)(['"]?)(--[\w-]+|[a-zA-Z]+)\2\s*:\s*(`[^`$]*`|'[^']*'|"[^"]*"|-?\d*\.?\d+)(?=\s*[,}\n])/g;
  for (const m of src.matchAll(entry)) {
    const prop = kebab(m[3]);
    if (!COLOR_PROP.test(prop) && !FONT_SIZE_PROP.test(prop)) continue;
    const value = m[4].replace(/^[`'"]|[`'"]$/g, '');
    const msg = checkValue(prop, value, true);
    if (!msg) continue;
    out.push({ file, ...lineCol(text, (m.index ?? 0) + m[1].length), message: `style object: ${msg}` });
  }
  out.push(...lintAttributes(file, src, text, 0, 'JSX attribute'));
  return out.sort((a, b) => a.line - b.line || a.col - b.col);
}

export function lintHtml(file: string, text: string): Violation[] {
  const src = text.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  const out: Violation[] = [];
  for (const m of src.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)) {
    if (/(?:^|\s)id\s*=\s*(["']?)tokens\1(?=[\s/>]|$)/i.test(m[1])) continue; // the token source itself
    const offset = (m.index ?? 0) + m[0].indexOf('>') + 1;
    out.push(...lintCss(file, m[2], { scss: false, offset, full: text }));
  }
  for (const m of src.matchAll(/(\s)style\s*=\s*(["'])([\s\S]*?)\2/gi)) {
    const offset = (m.index ?? 0) + m[0].indexOf(m[2]) + 1;
    out.push(
      ...lintCss(file, m[3], { scss: false, offset, full: text }).map((v) => ({ ...v, message: `inline style: ${v.message}` })),
    );
  }
  const tags = src.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, (m) => m.replace(/[^\n]/g, ' '));
  out.push(...lintAttributes(file, tags, text, 0, 'attribute'));
  return out.sort((a, b) => a.line - b.line || a.col - b.col);
}

const LINTED = /\.(scss|css|tsx|html?)$/i;

function walk(path: string, ignores: string[], files: string[], root: string) {
  // Ignores apply below the path given on the command line, so `lint:tokens <fixture dir>` still lints it.
  const below = `${sep}${relative(root, resolve(path))}${sep}`;
  if (ignores.some((i) => below.includes(i))) return;
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const e of readdirSync(path)) walk(join(path, e), ignores, files, root);
  } else if (LINTED.test(path)) {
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
  // Length variables are collected across all stylesheets first: `--x-size` may be defined in one file and used
  // as a font size in another.
  const texts = new Map(files.map((f) => [f, readFileSync(f, 'utf8')]));
  const lengthVars: LengthVars = new Map();
  for (const [f, t] of texts) if (/\.(s?css)$/i.test(f)) collectLengthVars(stripComments(t, /\.scss$/i.test(f)), lengthVars);
  const out: Violation[] = [];
  for (const [f, text] of texts) {
    if (/\.tsx$/i.test(f)) out.push(...lintTsx(f, text));
    else if (/\.html?$/i.test(f)) out.push(...lintHtml(f, text));
    else out.push(...lintCss(f, text, { scss: /\.scss$/i.test(f), lengthVars }));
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

# Token file format

One file, `styles/tokens/tokens.css`, holds every raw design value. Components and SCSS
helpers only use `var(--…)`. A direction (self-contained HTML page) exports exactly this
format, so porting an approved direction is: drop the file in, validate, rebuild.

```bash
npm run tokens:check -- path/to/direction-tokens.css   # validate only
npm run tokens:use   -- path/to/direction-tokens.css   # validate + copy to styles/tokens/tokens.css
```

## Rules

1. The file contains **one `:root { … }` block** and nothing else, apart from comments and
   optional leading `@import url("…");` lines for web fonts (e.g. Google Fonts CSS).
2. Every token below is **required**. Names are fixed; do not rename.
3. Extra tokens are allowed only with the `--x-` prefix (e.g. `--x-color-brand-gradient`).
4. Values may reference other tokens in the same file with `var(--…)`; nothing else.
5. No media queries in the token file. Reduced motion is handled globally in
   `app/globals.scss` (durations collapse to ~0); dark/alt themes are separate token files.
6. In a direction HTML page, put the same block in a `<style id="tokens">` element so it can
   be copied out verbatim.

Font tip: the `@import url()` line works (it is kept first in the built CSS), but for production
performance consider moving to `next/font` once the direction is approved and setting
`--font-*` to the generated family name.

## Required tokens (55)

| Group | Token | Meaning |
|---|---|---|
| color | `--color-bg` | page background |
| | `--color-surface` | cards, inputs, table background |
| | `--color-surface-raised` | dialogs, menus, popovers |
| | `--color-text` | primary text (AA on bg/surface) |
| | `--color-text-muted` | secondary text (AA on bg/surface) |
| | `--color-border` | hairlines, dividers |
| | `--color-accent` | primary action / brand |
| | `--color-accent-hover` | hover of accent |
| | `--color-accent-contrast` | text on accent (AA) |
| | `--color-focus` | focus ring color (≥3:1 vs adjacent) |
| | `--color-danger` `--color-success` `--color-warning` | status text/borders (AA on surface) |
| | `--color-overlay` | modal backdrop (use alpha) |
| font | `--font-display` `--font-body` `--font-mono` | full font stacks |
| | `--font-weight-regular` `--font-weight-medium` `--font-weight-bold` | numeric weights |
| type scale | `--text-xs` `--text-sm` `--text-base` `--text-lg` `--text-xl` `--text-2xl` `--text-3xl` `--text-4xl` | font sizes (rem or clamp()) |
| | `--leading-tight` `--leading-normal` | unitless line heights (headings / body) |
| | `--tracking-tight` `--tracking-normal` | letter-spacing (headings / body) |
| spacing | `--space-1` … `--space-10` | ascending spacing scale |
| | `--container-max` | max content width |
| radius | `--radius-sm` `--radius-md` `--radius-lg` `--radius-full` | corner radii (`0` allowed) |
| elevation | `--shadow-sm` `--shadow-md` | box-shadows (`none` allowed) |
| | `--focus-ring-width` | focus outline width (≥2px) |
| motion | `--duration-fast` `--duration-base` `--duration-slow` | durations (ms) |
| | `--ease-standard` `--ease-emphasized` | timing functions |

The authoritative list lives in `scripts/tokens.ts` (`REQUIRED_TOKENS`); keep this table in sync.

## Skeleton

```css
/* direction: <name> */
@import url("https://fonts.googleapis.com/css2?family=…&display=swap"); /* optional */
:root {
  --color-bg: …; --color-surface: …; --color-surface-raised: …;
  --color-text: …; --color-text-muted: …; --color-border: …;
  --color-accent: …; --color-accent-hover: …; --color-accent-contrast: …; --color-focus: …;
  --color-danger: …; --color-success: …; --color-warning: …; --color-overlay: …;
  --font-display: …; --font-body: …; --font-mono: …;
  --font-weight-regular: …; --font-weight-medium: …; --font-weight-bold: …;
  --text-xs: …; --text-sm: …; --text-base: …; --text-lg: …; --text-xl: …;
  --text-2xl: …; --text-3xl: …; --text-4xl: …;
  --leading-tight: …; --leading-normal: …; --tracking-tight: …; --tracking-normal: …;
  --space-1: …; --space-2: …; --space-3: …; --space-4: …; --space-5: …;
  --space-6: …; --space-7: …; --space-8: …; --space-9: …; --space-10: …; --container-max: …;
  --radius-sm: …; --radius-md: …; --radius-lg: …; --radius-full: …;
  --shadow-sm: …; --shadow-md: …; --focus-ring-width: …;
  --duration-fast: …; --duration-base: …; --duration-slow: …;
  --ease-standard: …; --ease-emphasized: …;
}
```

Examples: `examples/default.css` (the starter default, identical to `tokens.css` on a fresh
checkout) and `examples/alt.css` (dark, serif, square corners).

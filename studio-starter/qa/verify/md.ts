/** Tiny markdown helpers: heading sections, pipe tables, YAML-ish frontmatter. No dependencies. */
import { existsSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';

export const readText = (p: string): string => readFileSync(p, 'utf8');
export const exists = (p: string): boolean => existsSync(p);
export const rel = (project: string, p: string): string => relative(project, p) || p;

export interface Section {
  level: number;
  title: string;
  /** 1-based line of the heading. */
  line: number;
  /** Text under the heading up to the next heading of the same or a higher level (deeper headings included). */
  body: string;
}

/** Split markdown into heading sections. Headings inside code fences are ignored. */
export function sections(md: string): Section[] {
  const lines = md.split('\n');
  const heads: { level: number; title: string; idx: number }[] = [];
  let fence = false;
  lines.forEach((l, idx) => {
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    if (fence) return;
    const m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (m) heads.push({ level: m[1].length, title: m[2], idx });
  });
  return heads.map((h, i) => {
    let end = lines.length;
    for (let j = i + 1; j < heads.length; j++) {
      if (heads[j].level <= h.level) {
        end = heads[j].idx;
        break;
      }
    }
    return { level: h.level, title: h.title, line: h.idx + 1, body: lines.slice(h.idx + 1, end).join('\n') };
  });
}

export interface Table {
  header: string[];
  rows: string[][];
  /** 1-based line (within the parsed text) of the header row. */
  line: number;
}

const splitRow = (l: string): string[] => {
  const t = l.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '\\' && t[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (t[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else cur += t[i];
  }
  cells.push(cur.trim());
  return cells;
};

/** All pipe tables in a text (header row + separator row + data rows). */
export function tables(text: string): Table[] {
  const lines = text.split('\n');
  const out: Table[] = [];
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(lines[i])) fence = !fence;
    if (fence) continue;
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1] ?? '')) continue;
    const header = splitRow(lines[i]);
    const rows: string[][] = [];
    let j = i + 2;
    while (j < lines.length && /^\s*\|/.test(lines[j])) rows.push(splitRow(lines[j++]));
    out.push({ header, rows, line: i + 1 });
    i = j - 1;
  }
  return out;
}

/** Remove backticks / emphasis / links so cell text can be compared. */
export const plain = (s: string): string =>
  s
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** A cell that says nothing: empty, dashes, `?`, TBD/TODO, n/a. */
export const isBlank = (s: string): boolean => /^(|[-–—?.…]+|tbd|todo|n\/a|none)$/i.test(plain(s));

/** `none` placeholder row (agent files write a single `none` row for an empty table). */
export const isNoneRow = (row: string[]): boolean => row.every((c) => isBlank(c)) || (/^none$/i.test(plain(row[0] ?? '')) && row.slice(1).every((c) => isBlank(c) || /^none$/i.test(plain(c))));

export const colIndex = (t: Table, re: RegExp): number => t.header.findIndex((h) => re.test(plain(h)));

/** Frontmatter `key: value`, inline lists `[a, b]` and block lists (`- x`). Nested maps are ignored. */
export function frontmatter(md: string): Record<string, string | string[]> {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const out: Record<string, string | string[]> = {};
  if (!m) return out;
  let key: string | null = null;
  for (const l of m[1].split('\n')) {
    const kv = l.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      const v = kv[2].trim();
      if (v === '') out[key] = [];
      else if (v.startsWith('[') && v.endsWith(']')) out[key] = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      else out[key] = v.replace(/^["']|["']$/g, '');
      continue;
    }
    const li = l.match(/^\s+-\s+(.*)$/);
    if (li && key && Array.isArray(out[key])) (out[key] as string[]).push(li[1].trim().replace(/^["']|["']$/g, ''));
  }
  return out;
}

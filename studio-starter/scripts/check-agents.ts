// Checks that every .claude/agents/*.md declares `model: opus|sonnet|haiku` in its frontmatter.
//   npm run check:agents [-- <agents-dir>]
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ALLOWED_MODELS = ['opus', 'sonnet', 'haiku'];

/** Returns the value of the top-level `key:` in the leading `---` frontmatter block, or undefined. */
export function frontmatterValue(text: string, key: string): string | undefined {
  const m = text.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return undefined;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv && kv[1] === key) return kv[2].replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, '');
  }
  return undefined;
}

export interface AgentProblem { agent: string; problem: string }

export function checkAgents(dir: string): { total: number; problems: AgentProblem[] } {
  const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  const problems: AgentProblem[] = [];
  for (const f of files) {
    const text = readFileSync(join(dir, f), 'utf8');
    const name = frontmatterValue(text, 'name') ?? basename(f, '.md');
    const model = frontmatterValue(text, 'model');
    if (model === undefined || model === '') problems.push({ agent: name, problem: 'missing model' });
    else if (!ALLOWED_MODELS.includes(model)) problems.push({ agent: name, problem: `invalid model "${model}"` });
  }
  return { total: files.length, problems };
}

function main() {
  const dir = process.argv[2] ?? fileURLToPath(new URL('../../.claude/agents', import.meta.url));
  let result: ReturnType<typeof checkAgents>;
  try {
    result = checkAgents(dir);
  } catch {
    console.error(`check:agents: cannot read ${dir}`);
    process.exit(1);
  }
  const { total, problems } = result;
  if (total === 0) {
    console.error(`check:agents: no agents found in ${dir}`);
    process.exit(1);
  }
  if (problems.length) {
    for (const p of problems) console.error(`check:agents: ${p.agent}: ${p.problem} (expected one of ${ALLOWED_MODELS.join('|')})`);
    process.exit(1);
  }
  console.log(`check:agents: OK — ${total} agents, all declare model (${ALLOWED_MODELS.join('|')})`);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();

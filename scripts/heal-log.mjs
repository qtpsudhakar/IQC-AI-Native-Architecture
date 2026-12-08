// A simple log of every agent change to tests/: allowed edits and blocked attempts.
// Written by the Claude Code hooks; read with `npm run heals`.
import { appendFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const LOG = join(root, 'results', 'heal-log.jsonl');

export function logHeal(entry) {
  try {
    mkdirSync(dirname(LOG), { recursive: true });
    const file = entry.file ? relative(root, resolve(entry.file)).replace(/\\/g, '/') : undefined;
    appendFileSync(LOG, JSON.stringify({ time: new Date().toISOString(), ...entry, file }) + '\n');
  } catch {
    // logging must never break the agent's work
  }
}

export function readHeals() {
  if (!existsSync(LOG)) return [];
  return readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
}

// `node scripts/heal-log.mjs` prints a summary.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const heals = readHeals();
  if (!heals.length) {
    console.log('No agent changes to tests/ recorded yet (results/heal-log.jsonl).');
    process.exit(0);
  }
  const allowed = heals.filter((h) => h.outcome === 'allowed');
  const blocked = heals.filter((h) => h.outcome === 'blocked');
  console.log(`Agent changes to tests/: ${allowed.length} allowed by the quality gates, ${blocked.length} blocked.\n`);
  for (const h of heals) {
    const what = h.outcome === 'blocked' ? h.reasons.join(' ') : `${h.tool} (${h.linesChanged ?? '?'} lines)`;
    console.log(`${h.time.slice(0, 19).replace('T', ' ')}  ${h.outcome.toUpperCase().padEnd(7)}  ${h.file}  ${what}`);
  }
  console.log('\n"Allowed" means the quality gates let it through. The engineer still reviews every one: git diff tests/');
}

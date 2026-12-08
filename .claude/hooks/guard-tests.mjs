#!/usr/bin/env node
// Claude Code PreToolUse hook: a quality gate that blocks edits to tests/ breaking the Never list in AGENTS.md.
// Reads the tool call as JSON on stdin. Exit code 2 blocks the call; the message goes back to the agent.
// Blocked attempts are written to results/heal-log.jsonl.
import { readFileSync } from 'node:fs';
import { checkTestChange, isTestFile } from '../../scripts/quality-gates.mjs';
import { logHeal } from '../../scripts/heal-log.mjs';

let input;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0); // not a tool call we understand: do not block
}

const tool = input.tool_name;
const ti = input.tool_input || {};
const file = String(ti.file_path || '');
if (!isTestFile(file)) process.exit(0);

let before = '';
let after = '';
if (tool === 'Write') {
  after = ti.content || '';
  try { before = readFileSync(file, 'utf8'); } catch { before = ''; }
} else if (tool === 'Edit') {
  before = ti.old_string || '';
  after = ti.new_string || '';
} else if (tool === 'MultiEdit') {
  for (const e of ti.edits || []) { before += (e.old_string || '') + '\n'; after += (e.new_string || '') + '\n'; }
} else {
  process.exit(0);
}

const problems = checkTestChange(before, after);
if (problems.length) {
  logHeal({ outcome: 'blocked', tool, file, reasons: problems });
  console.error(
    `Blocked by .claude/hooks/guard-tests.mjs (AGENTS.md, "Never"): this edit to ${file} ${problems.join(' It also ')}\n` +
    'If the app is wrong, leave the test as it is and use the write-bug-report skill.'
  );
  process.exit(2);
}
process.exit(0);

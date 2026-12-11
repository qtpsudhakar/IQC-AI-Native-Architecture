#!/usr/bin/env node
// Claude Code PostToolUse hook: records every edit to tests/ that went through, in results/heal-log.jsonl.
import { readFileSync } from 'node:fs';
import { isTestFile } from '../../scripts/quality-gates.mjs';
import { logHeal } from '../../scripts/heal-log.mjs';

let input;
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { process.exit(0); }
const ti = input.tool_input || {};
if (!isTestFile(ti.file_path || '')) process.exit(0);

const lines = (t) => String(t || '').split('\n').length;
const linesChanged =
  input.tool_name === 'Write' ? lines(ti.content)
  : input.tool_name === 'Edit' ? Math.max(lines(ti.old_string), lines(ti.new_string))
  : (ti.edits || []).reduce((n, e) => n + Math.max(lines(e.old_string), lines(e.new_string)), 0);

logHeal({ outcome: 'allowed', tool: input.tool_name, file: ti.file_path, linesChanged });
process.exit(0);

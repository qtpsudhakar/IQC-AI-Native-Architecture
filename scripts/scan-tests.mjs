// Commit-time quality gate: the same checks as the Claude Code hook, for every tool and every person.
// Compares each staged file under tests/ with the last commit. Run by .githooks/pre-commit,
// or by hand: npm run scan
import { execSync } from 'node:child_process';
import { checkTestChange, isTestFile } from './quality-gates.mjs';

const git = (args) => {
  try { return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; }
};

const staged = git('diff --cached --name-only --diff-filter=ACMR').split('\n').filter((f) => f && isTestFile(f));
let failed = 0;
for (const f of staged) {
  const before = git(`show HEAD:"${f}"`);
  const after = git(`show :"${f}"`);
  const problems = checkTestChange(before, after);
  if (problems.length) {
    failed++;
    console.error(`✗ ${f}: ${problems.join(' It also ')}`);
  }
}
if (failed) {
  console.error('\nCommit blocked by scripts/scan-tests.mjs (AGENTS.md, "Never").');
  console.error('If the engineer approved this change, commit with: git commit --no-verify, and say so in the message.');
  process.exit(1);
}
console.log(`scan-tests: ${staged.length} test file(s) checked, no quality gate broken.`);

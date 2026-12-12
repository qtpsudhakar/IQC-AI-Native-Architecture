// Commit-time quality gate: the same checks as the Claude Code hook, for every tool and every person.
// Compares each staged file under tests/ with the last commit, and checks page objects against
// docs/standards/page-objects.md. Run by .githooks/pre-commit,
// or by hand: npm run scan
// In CI: node scripts/scan-tests.mjs origin/main compares the whole branch with main instead.
import { execSync } from 'node:child_process';
import { checkTestChange, isTestFile } from './quality-gates.mjs';
import { checkPageObject, isPageFile } from './check-pages.mjs';

const git = (args) => {
  try { return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; }
};

// No argument: the staged files. With a base ref: everything this branch changed since it left that ref.
const base = process.argv[2];
const from = base ? git(`merge-base ${base} HEAD`).trim() : 'HEAD';
if (!from) {
  console.error(`scan-tests: cannot find where this branch left "${base}". Fetch it first.`);
  process.exit(2);
}
const staged = git(base ? `diff --name-only --diff-filter=ACMR ${from} HEAD` : 'diff --cached --name-only --diff-filter=ACMR').split('\n').filter((f) => f && isTestFile(f));
let failed = 0;
for (const f of staged) {
  const before = git(`show ${from}:"${f}"`);
  const after = git(`show ${base ? 'HEAD' : ''}:"${f}"`);
  const problems = checkTestChange(before, after);
  if (isPageFile(f)) problems.push(...checkPageObject(f, after));
  if (problems.length) {
    failed++;
    console.error(`✗ ${f}: ${problems.join(' It also ')}`);
  }
}
if (failed) {
  console.error('\nBlocked by scripts/scan-tests.mjs (AGENTS.md, "Never", and docs/standards/page-objects.md).');
  console.error('If the engineer approved this change, commit with: git commit --no-verify, and say so in the message.');
  process.exit(1);
}
console.log(`scan-tests: ${staged.length} test file(s) checked, no quality gate broken.`);

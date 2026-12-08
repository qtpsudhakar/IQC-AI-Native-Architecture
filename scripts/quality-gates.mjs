// Quality gates: the "Never" items from AGENTS.md that a machine can check, shared by
// .claude/hooks/guard-tests.mjs (before an agent writes) and scripts/scan-tests.mjs (before a commit).
// Idea credit: Ivan Davidov's agentic-playwright (write-time hook + commit-time scan). See CREDITS.md.

export const isTestFile = (file) => /(^|\/)tests\/.+\.ts$/.test(String(file).replace(/\\/g, '/'));

const count = (text, re) => (text.match(re) || []).length;

/** Compare the old and new text of a test file. Returns a list of problems (empty = allowed). */
export function checkTestChange(before, after) {
  const problems = [];
  const added = (re) => count(after, re) > count(before, re);

  if (added(/waitForTimeout\s*\(/g)) problems.push('adds a hard wait (waitForTimeout). Use a web-first assertion instead.');
  if (added(/locator\(\s*['"`](\/\/|xpath=)/g)) problems.push('adds an XPath locator. Use getByRole, getByLabel or getByTestId.');
  if (added(/test\.(skip|fixme)\s*\(/g)) problems.push("adds test.skip or test.fixme. Skipping a test needs the engineer's approval.");

  // Every expect(...) line in the old text must still be there, unchanged.
  const expects = (t) => t.split('\n').map((l) => l.trim()).filter((l) => l.includes('expect('));
  const kept = new Set(expects(after));
  const changed = expects(before).filter((l) => !kept.has(l));
  if (changed.length) problems.push(`changes or removes an assertion: "${changed[0]}". Assertions and expected values are owned by the engineer.`);

  return problems;
}

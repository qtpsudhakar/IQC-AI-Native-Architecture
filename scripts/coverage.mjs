// Acceptance criteria coverage: which criterion (AC-n) in docs/features/coupons.md is covered by which test.
// Reads the numbered acceptance criteria from the doc and the @AC-n tags from tests/*.spec.ts.
// Usage: npm run coverage (scripts/evidence.mjs uses the same two functions)
// Idea credit: the traceability matrix in kaushalyacode/QA-Forge. See CREDITS.md.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The numbered acceptance criteria in the spec: [{ n: '1', text }]. */
export function readCriteria() {
  const doc = readFileSync(join(root, 'docs/features/coupons.md'), 'utf8');
  const acSection = doc.split(/^## Acceptance criteria\s*$/m)[1]?.split(/^## /m)[0] || '';
  return [...acSection.matchAll(/^(\d+)\.\s+(.+(?:\n {3}.+)*)/gm)].map((m) => ({
    n: m[1],
    text: m[2].replace(/\s+/g, ' ').replace(/\*\*/g, '').trim(),
  }));
}

/** The tagged tests: [{ file, name, criteria: ['1', '2'] }]. */
export function readTests() {
  const tests = [];
  for (const f of readdirSync(join(root, 'tests')).filter((f) => f.endsWith('.spec.ts') && f !== 'seed.spec.ts')) {
    const src = readFileSync(join(root, 'tests', f), 'utf8');
    for (const m of src.matchAll(/test\(\s*'([^']+)'\s*,\s*\{\s*tag:\s*(\[[^\]]*\]|'[^']*')/g)) {
      const tags = [...m[2].matchAll(/@AC-(\d+)/g)].map((t) => t[1]);
      tests.push({ file: f, name: m[1], criteria: tags });
    }
  }
  return tests;
}

// `node scripts/coverage.mjs` prints the matrix.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const criteria = readCriteria();
  const tests = readTests();
  let uncovered = 0;
  console.log('Acceptance criteria coverage: docs/features/coupons.md\n');
  for (const r of criteria) {
    const by = tests.filter((t) => t.criteria.includes(r.n));
    if (!by.length) uncovered++;
    console.log(`AC-${r.n}: ${r.text.slice(0, 70)}${r.text.length > 70 ? '…' : ''}`);
    console.log(by.length ? by.map((t) => `   ✓ ${t.name}  (${t.file})`).join('\n') : '   ✗ no test');
  }
  const untagged = tests.filter((t) => !t.criteria.length);
  console.log(`\n${criteria.length - uncovered} of ${criteria.length} acceptance criteria covered by ${tests.length} tests.`);
  if (untagged.length) console.log(`Tests without an AC tag: ${untagged.map((t) => t.name).join(', ')}`);
  process.exit(uncovered ? 1 : 0);
}

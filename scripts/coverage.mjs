// Rule coverage: which rule in docs/features/coupons.md is covered by which test.
// Reads the numbered rules from the doc and the @rule-N tags from tests/*.spec.ts.
// Usage: npm run coverage
// Idea credit: the traceability matrix in kaushalyacode/QA-Forge. See CREDITS.md.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const doc = readFileSync(join(root, 'docs/features/coupons.md'), 'utf8');

const rulesSection = doc.split(/^## Rules\s*$/m)[1]?.split(/^## /m)[0] || '';
const rules = [...rulesSection.matchAll(/^(\d+)\.\s+(.+(?:\n {3}.+)*)/gm)].map((m) => ({
  n: m[1],
  text: m[2].replace(/\s+/g, ' ').replace(/\*\*/g, '').trim(),
}));

const tests = [];
for (const f of readdirSync(join(root, 'tests')).filter((f) => f.endsWith('.spec.ts') && f !== 'seed.spec.ts')) {
  const src = readFileSync(join(root, 'tests', f), 'utf8');
  for (const m of src.matchAll(/test\(\s*'([^']+)'\s*,\s*\{\s*tag:\s*(\[[^\]]*\]|'[^']*')/g)) {
    const tags = [...m[2].matchAll(/@rule-(\d+)/g)].map((t) => t[1]);
    tests.push({ file: f, name: m[1], rules: tags });
  }
}

let uncovered = 0;
console.log('Rule coverage: docs/features/coupons.md\n');
for (const r of rules) {
  const by = tests.filter((t) => t.rules.includes(r.n));
  if (!by.length) uncovered++;
  console.log(`Rule ${r.n}: ${r.text.slice(0, 70)}${r.text.length > 70 ? '…' : ''}`);
  console.log(by.length ? by.map((t) => `   ✓ ${t.name}  (${t.file})`).join('\n') : '   ✗ no test');
}
const untagged = tests.filter((t) => !t.rules.length);
console.log(`\n${rules.length - uncovered} of ${rules.length} rules covered by ${tests.length} tests.`);
if (untagged.length) console.log(`Tests without a rule tag: ${untagged.map((t) => t.name).join(', ')}`);
process.exit(uncovered ? 1 : 0);

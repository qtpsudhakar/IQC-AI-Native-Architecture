// Run the tests for some rules only: the regression selection for one change.
// Usage: npm run regression -- 2 7          (tests tagged @rule-2 or @rule-7)
//        npm run regression -- 2 7 --list   (show the selection, run nothing)
// Any argument that is not a rule number is passed to Playwright as it is.
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const rules = args.filter((a) => /^\d+$/.test(a));
const rest = args.filter((a) => !/^\d+$/.test(a));
if (!rules.length) {
  console.error('Give at least one rule number, for example: npm run regression -- 2 7');
  process.exit(2);
}
const grep = `@rule-(${rules.join('|')})\\b`;
console.log(`Regression for rule${rules.length > 1 ? 's' : ''} ${rules.join(', ')}: --grep "${grep}"`);
const r = spawnSync('npx', ['playwright', 'test', 'tests/checkout-coupon.spec.ts', 'tests/checkout-coupon-rules.spec.ts', '--grep', grep, ...rest],
  { stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(r.status ?? 1);

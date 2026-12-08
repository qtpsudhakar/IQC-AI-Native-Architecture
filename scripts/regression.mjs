// Run the tests for some acceptance criteria only: the regression selection for one change.
// Usage: npm run regression -- 2 7          (tests tagged @AC-2 or @AC-7)
//        npm run regression -- 2 7 --list   (show the selection, run nothing)
// Any argument that is not an AC number is passed to Playwright as it is.
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const criteria = args.filter((a) => /^\d+$/.test(a));
const rest = args.filter((a) => !/^\d+$/.test(a));
if (!criteria.length) {
  console.error('Give at least one acceptance criterion number, for example: npm run regression -- 2 7');
  process.exit(2);
}
const grep = `@AC-(${criteria.join('|')})\\b`;
console.log(`Regression for AC-${criteria.join(', AC-')}: --grep "${grep}"`);
const r = spawnSync('npx', ['playwright', 'test', 'tests/checkout-coupon.spec.ts', 'tests/checkout-coupon-criteria.spec.ts', '--grep', grep, ...rest],
  { stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(r.status ?? 1);

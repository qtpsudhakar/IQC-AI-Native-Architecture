// Put the repository back the way it was before a demo: undo changes to tracked files,
// remove everything the agents wrote in specs/, results/ and bugs/, and clear test output.
// Usage: npm run demo:reset
import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const run = (cmd) => { console.log(`> ${cmd}`); execSync(cmd, { stdio: 'inherit' }); };

run('git checkout -- .');
run('git clean -fd specs results bugs');
for (const dir of ['test-results', 'playwright-report']) rmSync(dir, { recursive: true, force: true });
console.log('\nReset done. Current branch:');
run('git branch --show-current');

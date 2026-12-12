// One command for the review: run every coupon test, build the evidence page, open both reports.
// Run it after the agent has finished. A failing test does not stop it: the reports are there to show it.
// Usage: npm run demo:report (Ctrl+C closes the Playwright report)
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const lastRun = join(root, 'results', 'last-run.json');
const evidence = join(root, 'results', 'evidence.html');

const run = (cmd) => {
  console.log(`\n> ${cmd}`);
  return spawnSync(cmd, { cwd: root, shell: true, stdio: 'inherit' }).status;
};

rmSync(lastRun, { force: true }); // never report an older run as this one
run('npm run test:all');
if (!existsSync(lastRun)) {
  console.error('\nThe tests did not run, so there is nothing to report. Fix the error above first.');
  process.exit(1);
}
if (run('npm run evidence') !== 0) process.exit(1);

const open = { win32: 'start ""', darwin: 'open' }[process.platform] || 'xdg-open';
try {
  execSync(`${open} "${evidence}"`, { stdio: 'ignore' });
} catch {
  console.log(`Open this file in your browser: ${evidence}`);
}
// Opens the browser and keeps serving until Ctrl+C. Port 0 means any free port, so a report left open does not break this one.
run('npm run report -- --port 0');

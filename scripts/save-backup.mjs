// After a good rehearsal, copy what the agents really produced into a backup folder
// OUTSIDE this repository (for example your private presenter kit), so the fallback
// slides and files are genuine.
// Usage: npm run save-backup -- ../presenter-kit/backup-outputs
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

const target = process.argv[2];
if (!target) {
  console.error('Give a folder outside the repository: npm run save-backup -- ../presenter-kit/backup-outputs');
  process.exit(1);
}
const dest = resolve(target, `run-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`);
if (!relative(process.cwd(), dest).startsWith('..')) {
  console.error('The backup must live outside this repository, or agents could read the answers.');
  process.exit(1);
}
mkdirSync(dest, { recursive: true });
let copied = 0;
for (const dir of ['specs', 'results', 'bugs']) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((f) => f !== '.gitkeep')) {
    cpSync(join(dir, f), join(dest, dir, f), { recursive: true });
    copied++;
  }
}
console.log(`${copied} file(s) saved to ${dest}`);
console.log('Also save your screen recording of the run there (Windows: Win+Alt+R, macOS: Cmd+Shift+5).');

// The AI-native evidence report: one page for the engineer, collected from files already in the repository.
// No AI writes it, and it never gives a verdict. It reads:
//   docs/features/ and the @AC-n tags   the acceptance criteria and the tests that cover them
//   results/last-run.json               the last Playwright run
//   results/heal-log.jsonl              agent edits to tests/: allowed and blocked
//   bugs/ and specs/                    drafts waiting for the engineer
// Usage: npm run test:all, then npm run evidence. Writes results/evidence.html.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCriteria, readTests } from './coverage.mjs';
import { readHeals } from './heal-log.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'results', 'evidence.html');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const when = (t) => new Date(t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

/** The last Playwright run as { start, results: Map('file|title' → { status, message, screenshot }) }. */
function readRun() {
  const path = join(root, 'results', 'last-run.json');
  if (!existsSync(path)) return null;
  const report = JSON.parse(readFileSync(path, 'utf8'));
  const results = new Map();
  const walk = (suite) => {
    for (const spec of suite.specs || []) {
      const attempts = spec.tests.flatMap((t) => t.results);
      const last = attempts.at(-1);
      const skipped = !last || last.status === 'skipped';
      const shot = last?.attachments?.find((a) => a.name === 'screenshot' && a.path && existsSync(a.path));
      const raw = last?.errors?.[0]?.message || '';
      results.set(`${spec.file.split(/[\\/]/).pop()}|${spec.title}`, {
        status: skipped ? 'skipped' : spec.ok ? 'passed' : 'failed',
        message: raw.replace(/\u001b\[[0-9;]*m/g, '').split('Call log:')[0].trim(),
        screenshot: shot && `data:image/png;base64,${readFileSync(shot.path).toString('base64')}`,
      });
    }
    (suite.suites || []).forEach(walk);
  };
  report.suites.forEach(walk);
  return { start: report.stats.startTime, results, errors: (report.errors || []).length };
}

/** Markdown drafts in a folder: [{ path, title, criteria, waiting }]. */
function readDrafts(folder) {
  const dir = join(root, folder);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const text = readFileSync(join(dir, f), 'utf8');
    return {
      path: `${folder}/${f}`,
      title: (text.match(/^#\s+(.+)$/m)?.[1] || f).replace(/^bug draft:\s*/i, ''),
      criteria: [...new Set([...text.matchAll(/\bAC-(\d+)/g)].map((m) => m[1]))].sort((a, b) => a - b),
      waiting: /waiting for/i.test(text),
    };
  });
}

const run = readRun();
const tests = readTests().map((t) => ({ ...t, ...(run?.results.get(`${t.file}|${t.name}`) || { status: 'not run' }) }));
const criteria = readCriteria().map((c) => {
  const by = tests.filter((t) => t.criteria.includes(c.n));
  const has = (s) => by.some((t) => t.status === s);
  const status = !by.length ? 'no test' : has('failed') ? 'failing' : by.every((t) => t.status === 'passed') ? 'passing' : has('passed') ? 'partly run' : 'not run';
  return { ...c, by, status };
});
const heals = readHeals();
const blocked = heals.filter((h) => h.outcome === 'blocked');
const allowed = heals.filter((h) => h.outcome === 'allowed');
const bugs = readDrafts('bugs');
const plans = readDrafts('specs').filter((p) => p.waiting);
const failedTests = tests.filter((t) => t.status === 'failed');
const withStatus = (...s) => criteria.filter((c) => s.includes(c.status));
const names = (list) => list.map((c) => `AC-${c.n}`).join(', ');

const testsDir = join(root, 'tests');
const changedLater = run && readdirSync(testsDir, { recursive: true })
  .filter((f) => String(f).endsWith('.ts'))
  .some((f) => statSync(join(testsDir, String(f))).mtimeMs > Date.parse(run.start));

// What the engineer has to decide: built only from the facts above.
const decisions = [];
if (!run) decisions.push(['Run the tests first', 'There is no run to judge. Use npm run test:all.']);
if (run?.errors) decisions.push(['Check the run', `Playwright reported ${plural(run.errors, 'error')} outside the tests.`]);
if (changedLater) decisions.push(['Run the tests again', 'Files in tests/ changed after this run, so the results may be out of date.']);
if (failedTests.length) {
  decisions.push([
    `Classify ${plural(failedTests.length, 'failing test')} (${names(withStatus('failing'))})`,
    'Product defect, test defect or environment issue?' + (bugs.length ? '' : ' No bug draft has been written yet.'),
  ]);
}
for (const b of bugs) decisions.push([`File or reject: ${b.title}`, b.path]);
for (const p of plans) decisions.push([`Approve or correct: ${p.title}`, p.path]);
if (allowed.length) decisions.push([`Review ${plural(allowed.length, 'agent edit')} to tests/`, 'Passing the gates is not an approval. Use git diff tests/.']);
if (withStatus('no test').length) decisions.push([`Accept or close the gap: ${names(withStatus('no test'))}`, 'No test covers it.']);
if (run && withStatus('not run', 'partly run').length) decisions.push([`Accept or run: ${names(withStatus('not run', 'partly run'))}`, 'Not every test for these was in the last run. Use npm run test:all.']);

const covered = criteria.filter((c) => c.by.length).length;
const tiles = [
  [`${covered} of ${criteria.length}`, 'criteria have a test', covered < criteria.length],
  [run ? withStatus('failing').length : '–', 'criteria failing', withStatus('failing').length > 0],
  [blocked.length, `agent edit${blocked.length === 1 ? '' : 's'} blocked`, false],
  [bugs.length, `bug draft${bugs.length === 1 ? '' : 's'}`, false],
];

const badge = (s) => `<span class="badge ${s.replace(/ /g, '-')}">${s}</span>`;
const none = (text) => `<p class="none">${text}</p>`;
const healRow = (h) => `<tr><td>${badge(h.outcome)}</td><td><code>${esc(h.file)}</code><br>${
  h.outcome === 'blocked' ? esc((h.reasons || []).join(' ')) : `${esc(h.tool)}, ${esc(h.linesChanged ?? '?')} lines`
}</td><td class="time">${when(h.time)}</td></tr>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI-Native Evidence Report</title>
<style>
  :root { --ink: #1e293b; --soft: #52607a; --line: #dbe2ec; --navy: #1e3a8a; --bad: #b91c1c; --good: #166534; --warn: #92400e; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f8fafc; color: var(--ink); font: 18px/1.5 "Segoe UI", system-ui, sans-serif; }
  header { background: var(--navy); color: #fff; padding: 28px 0; }
  header > div, main { max-width: 1040px; margin: 0 auto; }
  h1 { margin: 0; font-size: 1.9rem; line-height: 1.2; }
  header p { margin: 6px 0 0; color: #dbe4ff; }
  header > div, main { padding-left: 24px; padding-right: 24px; }
  main { padding-top: 24px; padding-bottom: 24px; }
  h2 { margin: 40px 0 10px; font-size: 1.3rem; color: var(--navy); }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; }
  .tile { background: #fff; border: 1px solid var(--line); border-radius: 8px; padding: 14px 18px; }
  .tile b { display: block; font-size: 2rem; line-height: 1.2; }
  .tile.alert b { color: var(--bad); }
  .verdict { margin-top: 14px; background: #fff; border: 2px solid var(--navy); border-radius: 8px; padding: 14px 20px; }
  .verdict strong { font-size: 1.2rem; color: var(--navy); }
  ol { margin: 8px 0 0; padding-left: 1.4em; }
  li { margin: 8px 0; }
  small, .time, .none { color: var(--soft); }
  small { font-size: .88rem; }
  .scroll { overflow-x: auto; background: #fff; border: 1px solid var(--line); border-radius: 8px; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; vertical-align: top; padding: 10px 14px; border-top: 1px solid var(--line); }
  thead th { border-top: 0; font-size: .88rem; color: var(--soft); }
  td:first-child, .time { white-space: nowrap; }
  td code { overflow-wrap: anywhere; }
  .badge { display: inline-block; border-radius: 4px; padding: 1px 9px; font-size: .88rem; font-weight: 600; white-space: nowrap; background: #fef3c7; color: var(--warn); }
  .failing, .failed, .blocked, .no-test { background: #fee2e2; color: var(--bad); }
  .passing, .passed, .allowed { background: #dcfce7; color: var(--good); }
  .test { margin: 4px 0; }
  .proof { background: #fff; border: 1px solid var(--line); border-radius: 8px; padding: 16px 18px; margin-bottom: 14px; }
  .proof h3 { margin: 0 0 8px; font-size: 1.05rem; }
  pre { margin: 0; padding: 12px; background: #f1f5f9; border-radius: 6px; font-size: .88rem; overflow-x: auto; }
  img { display: block; max-width: 100%; margin-top: 12px; border: 1px solid var(--line); border-radius: 6px; }
  footer { margin: 40px 0 16px; padding-top: 14px; border-top: 1px solid var(--line); color: var(--soft); font-size: .88rem; }
  @media print { body { background: #fff; font-size: 12px; } .proof, tr { break-inside: avoid; } }
</style>
</head>
<body>
<header><div>
  <h1>AI-Native Evidence Report</h1>
  <p>Coupons at checkout. ${run ? `Last test run: ${when(run.start)}.` : 'No test run recorded yet.'}</p>
</div></header>
<main>
  <div class="tiles">
${tiles.map(([n, label, alert]) => `    <div class="tile${alert ? ' alert' : ''}"><b>${n}</b>${label}</div>`).join('\n')}
  </div>
  <div class="verdict">
    <strong>Verdict: the engineer decides</strong>
    ${decisions.length
      ? `<ol>${decisions.map(([what, why]) => `<li><b>${esc(what)}</b><br><small>${esc(why)}</small></li>`).join('')}</ol>`
      : none('Nothing is waiting. Every criterion has a passing test, and no draft or agent edit is open.')}
  </div>

  <h2>1. Is every acceptance criterion tested?</h2>
  <div class="scroll"><table>
    <thead><tr><th>Criterion</th><th>What the spec says, and its tests</th><th>Result</th></tr></thead>
    <tbody>
${criteria.map((c) => `      <tr><td><b>AC-${c.n}</b></td><td>${esc(c.text)}${
  c.by.map((t) => `<div class="test"><small>${esc(t.name)}: ${t.status}</small></div>`).join('')
}</td><td>${badge(c.status)}</td></tr>`).join('\n')}
    </tbody>
  </table></div>

  <h2>2. What did the agents change, and what was blocked?</h2>
  ${heals.length
    ? `<div class="scroll"><table><thead><tr><th>Gate</th><th>File in tests/</th><th>When</th></tr></thead><tbody>${[...blocked, ...allowed].map(healRow).join('')}</tbody></table></div>`
    : none('No agent edits to tests/ are recorded.')}

  <h2>3. What failed, and what is the proof?</h2>
  ${failedTests.length
    ? failedTests.map((t) => `<div class="proof"><h3>${esc(t.name)} <small>(${t.criteria.map((n) => `AC-${n}`).join(', ')}, tests/${esc(t.file)})</small></h3><pre>${esc(t.message)}</pre>${
      t.screenshot ? `<img alt="The shop when this test failed" src="${t.screenshot}">` : ''}</div>`).join('\n  ')
    : none(run ? 'No test failed in the last run.' : 'No test run recorded yet.')}

  <h2>4. Which bug drafts are waiting?</h2>
  ${bugs.length
    ? `<div class="scroll"><table><thead><tr><th>Criteria</th><th>Draft</th></tr></thead><tbody>${bugs.map((b) => `<tr><td>${b.criteria.map((n) => `AC-${n}`).join(', ') || '–'}</td><td>${esc(b.title)}<br><code>${esc(b.path)}</code></td></tr>`).join('')}</tbody></table></div>`
    : none('No bug draft in bugs/.')}

  <footer>
    Collected by <code>scripts/evidence.mjs</code> on ${when(Date.now())} from the spec, the last test run, the gate log and the drafts. No AI wrote this page.
    The gate log records Claude Code edits to <code>tests/</code> only. For traces, use <code>npm run report</code>.
  </footer>
</main>
</body>
</html>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, html);
console.log(`${covered} of ${criteria.length} criteria have a test, ${run ? withStatus('failing').length : 'unknown'} failing. Agent edits: ${allowed.length} allowed, ${blocked.length} blocked. Bug drafts: ${bugs.length}.`);
console.log(`Waiting for the engineer: ${decisions.length}.`);
console.log(`\nReport: ${OUT}`);

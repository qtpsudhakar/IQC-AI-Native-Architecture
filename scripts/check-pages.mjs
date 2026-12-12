// Page object check: the standards in docs/standards/page-objects.md that a machine can check.
// Run by hand or in CI: npm run check:pages. scripts/scan-tests.mjs runs the same check before a commit.
// Idea credit: the PSD standards in qtpsudhakar/psd-agentic. See CREDITS.md.
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const isPageFile = (file) => /(^|\/)tests\/pages\/.+\.ts$/.test(String(file).replace(/\\/g, '/'));

const LOCATOR = /\.(getBy\w+|locator|frameLocator)\s*\(/;

/** Blank out comments and the text inside quotes, so braces and semicolons in them are not read as code. */
const codeOnly = (text) => text.replace(
  /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g,
  (m) => (m.startsWith('/') ? '' : "''"),
);

/** The body of every async method: from its opening brace to the matching closing brace. */
function asyncMethods(code) {
  return [...code.matchAll(/\basync\s+(\w+)\s*\([^)]*\)[^{;]*\{/g)].map((m) => {
    const start = m.index + m[0].length;
    let end = start;
    for (let depth = 1; depth && end < code.length; end++) {
      if (code[end] === '{') depth++;
      if (code[end] === '}') depth--;
    }
    return { name: m[1], body: code.slice(start, end) };
  });
}

/** Check one page object. Returns a list of problems (empty = follows the standards). */
export function checkPageObject(file, text) {
  const problems = [];
  const code = codeOnly(text);

  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.page\.ts$/.test(basename(file))) {
    problems.push('is not named <page>.page.ts in lowercase kebab-case.');
  }
  if (/\bclass\s+\w+\s+extends\b/.test(code)) {
    problems.push('extends another class. Page objects have no base class.');
  }

  const methods = asyncMethods(code);
  for (const { name, body } of methods) {
    if (LOCATOR.test(body)) problems.push(`builds a locator inside ${name}(). Declare it with the other locators.`);
    if (!/\bexpect\s*\(/.test(body)) problems.push(`does not verify the action ${name}(). End it with an expect that shows it happened.`);
  }

  // Each statement that builds a locator, outside the actions.
  let locators = code;
  for (const { body } of methods) locators = locators.replace(body, '');
  for (const statement of locators.split(';').filter((s) => LOCATOR.test(s))) {
    const name = statement.match(/this\.(\w+)\s*=(?!=)/)?.[1] ?? statement.match(/(\w+)\s*\([^)]*\)\s*(?::\s*Locator\s*)?\{\s*return\b/)?.[1] ?? 'a locator';
    if (!/\.describe\s*\(/.test(statement)) problems.push(`has no .describe('...') on ${name}.`);
  }

  for (const [, method] of code.matchAll(/\.(getBy\w+|locator|frameLocator|nth|first|last)\s*\(/g)) {
    if (!['getByRole', 'getByLabel', 'getByTestId'].includes(method)) {
      problems.push(`uses ${method}(). Use getByRole, getByLabel or getByTestId.`);
    }
  }
  if (/\.(toHaveText|toContainText)\s*\(/.test(code) || text.includes('₹')) {
    problems.push('holds an expected total or message. Those belong in the test, from docs/features/.');
  }
  return problems;
}

// `node scripts/check-pages.mjs` checks every page object.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = join(root, 'tests', 'pages');
  const files = readdirSync(folder).filter((f) => f.endsWith('.ts'));
  let failed = 0;
  for (const f of files) {
    const problems = checkPageObject(f, readFileSync(join(folder, f), 'utf8'));
    if (problems.length) failed++;
    for (const p of problems) console.error(`✗ tests/pages/${f} ${p}`);
  }
  if (failed) {
    console.error('\nThe standards: docs/standards/page-objects.md');
    process.exit(1);
  }
  console.log(`check-pages: ${files.length} page object(s) checked, all follow docs/standards/page-objects.md.`);
}

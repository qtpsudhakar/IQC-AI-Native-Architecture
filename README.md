# IQC AI-Native Architecture: a sample AI-native test repository

The sample for **AI-Native Test Architecture** (QTP Sudhakar) at the Indian QA Club meetup,
12 Dec 2026: *agents do the work; engineers own the spec and the verdict.*

One small shop (IQC Shop), one coupon feature with seven acceptance criteria (AC-1 to AC-7), eight Playwright tests, and
everything an AI agent needs to work on it safely. One defect is planted on purpose.

The follow-up talk, **Virtual QA Team** (Swaroop Nadella), builds a team of agents on this
same foundation: [IQC-Agentic-QATeam](https://github.com/qtpsudhakar/IQC-Agentic-QATeam).

```mermaid
flowchart TB
    E(["Engineer<br/>writes the spec, owns the verdict"])
    subgraph Arch["The box: seven parts in the repository"]
        I["1. Instructions<br/>AGENTS.md"] --- S["2. Skills<br/>.claude/skills"] --- C["3. The spec<br/>docs/features"]
        A["4. Agents<br/>planner, generator, healer"] --- T["5. Connected tools<br/>Playwright MCP, CLI"]
        G["6. Quality gates<br/>hooks, pre-commit, CI"] --- V["7. Evidence<br/>@AC tags, coverage, traces, bug drafts"]
        I & S & C --> A
        A --> G
        T --> V
    end
    E -->|writes| C
    V -->|reviewed by| E
```

Try it without installing anything: open the repository in **GitHub Codespaces** or a
**Dev Container** (`.devcontainer/`). Node.js, Chromium and Claude Code are set up for you.

## Prerequisites

| What | Why |
|---|---|
| Node.js (current LTS) and npm | Runs the shop and Playwright |
| Git | `git diff` and the reset command in the demos |
| VS Code | To read the files during the talk |
| [Claude Code](https://claude.com/claude-code), signed in | Runs the agents. The skills, agents, hooks and `CLAUDE.md` are in Claude Code's formats |
| Internet connection | The agents call the model; the tests themselves run offline |

The first time you open the folder in Claude Code:
- approve the **Playwright MCP server** from `.mcp.json`, or the planner, generator and healer cannot drive the browser;
- type `/agents` and check for the three Playwright agents: planner, generator and healer.

Other tools: GitHub Copilot, Cursor and Codex read `AGENTS.md` (Copilot and Cursor through
`.github/copilot-instructions.md` and `.cursor/rules/`). Regenerate the Playwright agents for
them with `npx playwright init-agents --loop=vscode` (or `--loop=opencode`).

## Set up

```bash
npm install            # also turns on the commit-time quality gate (.githooks/)
npx playwright install chromium
npm test               # the demo file: 3 passed, 1 failed
npm run test:all       # every acceptance criterion: 6 passed, 2 failed
```

The tests start the shop for you. To look at it yourself: `npm start`, then open
http://localhost:3000.

## Commands

| Command | What it does |
|---|---|
| `npm test` | The demo tests (`tests/checkout-coupon.spec.ts`) |
| `npm run test:all` | Every coupon acceptance criterion, both spec files |
| `npm run coverage` | Which acceptance criterion (AC-n) in `docs/features/coupons.md` each test covers |
| `npm run heals` | Every agent change to `tests/`: allowed and blocked |
| `npm run evidence` | One page for the engineer, `results/evidence.html`: criteria, agent edits, failures, bug drafts. Run `npm run test:all` first |
| `npm run scan` | The commit-time quality gate, by hand |
| `npm run check:pages` | Page objects against `docs/standards/page-objects.md` |
| `npm run regression -- 2 7` | Only the tests for AC-2 and AC-7 (add `--list` to preview) |
| `npm run demo:report` | All in one: run every coupon test, build the evidence page, open both reports. Run it after the agent has finished |
| `npm run demo:reset` | Undo everything a demo changed |
| `npm run save-backup -- <folder>` | Copy the agents' real outputs to a folder outside the repo |
| `npm run typecheck` | TypeScript check |

## The seven parts in this repository

| Part | Path | What it holds |
|---|---|---|
| 1. Instructions | `AGENTS.md`, `tests/AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursor/rules/` | One handbook, with the **Never** section, pointed to from every tool |
| 2. Skills | `.claude/skills/` | `review-change`, `design-test-cases`, `plan-regression`, `debug-failing-test`, `write-bug-report` |
| 3. The spec | `docs/features/coupons.md`, `docs/glossary.md` | Acceptance criteria and expected values: the source of truth |
| 4. Agents | `.claude/agents/playwright-test-*.md` | Playwright planner, generator and healer, each with a project rules block |
| 5. Connected tools | `.mcp.json`, `package.json` | Playwright MCP (the live browser) and the command line |
| 6. Quality gates | `.claude/hooks/`, `.githooks/`, `scripts/`, `.github/workflows/` | Checks on every change to `tests/`, with no AI |
| 7. Evidence | `specs/`, `results/`, `bugs/`, the `@AC-n` tags | Plans, coverage per criterion, run results and bug drafts, on one page for the engineer to review (`npm run evidence`) |

The box wraps an ordinary Playwright framework: `tests/` holds the specs, the fixture and the page object.

Also: `docs/standards/page-objects.md` (how page objects are written), `prompts/` (the live demo prompts) and `exercises/` (five exercises to try afterwards).

## The demos

Run `npm test`, then follow `prompts/talk1-ai-native-demo.md`. Watch what the agent changes,
and what it is not allowed to change. When the agent has finished, `npm run demo:report` runs every
test and opens the evidence page and the Playwright report.

For the healer demo, this command renames the shop's "Apply coupon" button to "Apply":

```bash
git restore --source=origin/demo/ui-change-ac app/public/index.html
```

The healer may fix that locator; the SAVE10 test must still fail for the real reason.
`npm run demo:reset` puts the button name back.

## Quality gates the machine enforces

`AGENTS.md` tells agents what never to do. These quality gates enforce the most important items:

| Where | When | What it blocks |
|---|---|---|
| `.claude/hooks/guard-tests.mjs` | Before Claude Code writes a file in `tests/` | A changed or removed `expect(...)`, `waitForTimeout`, XPath, `test.skip`, `test.fixme` |
| `.githooks/pre-commit` → `scripts/scan-tests.mjs` | Before any commit, from any tool or person | The same checks, and the page object standards (`scripts/check-pages.mjs`) |
| `.github/workflows/tests.yml` → `scripts/scan-tests.mjs origin/main` | In CI, for the branch you run it on | The same checks, on everything the branch changed in `tests/` |

Locator fixes go through. Every change and every blocked attempt is logged:
`npm run heals`. "Allowed by the quality gates" still means the engineer reviews it.

## Run it in CI

`.github/workflows/tests.yml` runs the tests on demand (Actions → Coupon tests → Run
workflow) and uploads the report and traces. It is expected to end with one failure:
the planted defect.

## Contributing and credits

See [CONTRIBUTING.md](CONTRIBUTING.md). Several ideas come from other open-source
projects: [CREDITS.md](CREDITS.md).

## Licence

[MIT](LICENSE). Indian QA Club · indianqaclub.com

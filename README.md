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
    subgraph Arch["The repository: five foundations"]
        G["Verification gate<br/>hooks + pre-commit + human review"]
        A["AI agent<br/>Playwright planner, generator, healer"]
        I["Instructions<br/>AGENTS.md"] --- S["Skills<br/>.claude/skills"] --- T["Tools<br/>Playwright, MCP, Git"]
        C["Context<br/>docs/features: acceptance criteria and expected values"]
        C --> I & S & T --> A --> G
    end
    E -->|writes| I & S & C
    E -->|decides| G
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
| `npm run scan` | The commit-time quality gate, by hand |
| `npm run regression -- 2 7` | Only the tests for AC-2 and AC-7 (add `--list` to preview) |
| `npm run demo:reset` | Undo everything a demo changed |
| `npm run save-backup -- <folder>` | Copy the agents' real outputs to a folder outside the repo |
| `npm run typecheck` | TypeScript check |

## The five foundations in this repository

| Foundation | Path | What it holds |
|---|---|---|
| Context | `docs/features/coupons.md`, `docs/glossary.md` | Acceptance criteria and expected values: the spec, the source of truth |
| Instructions | `AGENTS.md`, `tests/AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursor/rules/` | One set of instructions, with the **Never** section, pointed to from every tool |
| Skills | `.claude/skills/` | `review-change`, `design-test-cases`, `plan-regression`, `debug-failing-test`, `write-bug-report` |
| Tools | `.claude/agents/playwright-test-*.md`, `.mcp.json` | Playwright planner, generator, healer and their browser server |
| Verification | `tests/`, `.claude/hooks/`, `.githooks/`, `scripts/` | Specs tagged by acceptance criterion (`@AC-n`), page object, fixture, and the quality gates |

Also: `prompts/` (the live demo prompts) and `exercises/` (five exercises to try afterwards).

## The demos

Run `npm test`, then follow `prompts/talk1-ai-native-demo.md`. Watch what the agent changes,
and what it is not allowed to change.

The branch **`demo/ui-change`** renames the shop's "Apply coupon" button to "Apply". The
healer may fix that locator; the SAVE10 test must still fail for the real reason.

## Quality gates the machine enforces

`AGENTS.md` tells agents what never to do. These quality gates enforce the most important items:

| Where | When | What it blocks |
|---|---|---|
| `.claude/hooks/guard-tests.mjs` | Before Claude Code writes a file in `tests/` | A changed or removed `expect(...)`, `waitForTimeout`, XPath, `test.skip`, `test.fixme` |
| `.githooks/pre-commit` → `scripts/scan-tests.mjs` | Before any commit, from any tool or person | The same checks |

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

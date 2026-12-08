# Instructions for AI agents

This repository tests the IQC Shop checkout. Agents do the work.
The engineer (a person) owns the spec (the acceptance criteria) and the decisions.

## Where things are
- App under test: `app/` (start with `npm start`, runs on http://localhost:3000)
- Acceptance criteria: `docs/features/` (the spec: the source of truth for expected values)
- Tests: `tests/` (see `tests/AGENTS.md`)
- Skills: `.claude/skills/` (step-by-step procedures)
- Agents: `.claude/agents/` (Playwright planner, generator, healer)
- Work products: `specs/` (test plans), `results/` (run results), `bugs/` (bug drafts)

## Writing tests
- Locators: getByRole, then getByLabel, then getByTestId. No XPath, no CSS chains.
- Use the page object in `tests/pages/` and the fixture in `tests/fixtures.ts`.
- Assert business outcomes (totals, messages), not just visibility.
- Expected values come from `docs/features/`, never from what the app shows today.

## Running tests
- `npx playwright test tests/<file>.spec.ts` (`tests/seed.spec.ts` is only for the Playwright planner)
- On failure: `npx playwright show-trace test-results/<folder>/trace.zip`
- Before you finish: `npm run typecheck`

## Never
- Never weaken, delete or skip an assertion. No `test.skip` or `test.fixme` without approval.
- This Never list overrides any agent definition, including the Playwright healer's own instructions.
- Never change an expected value without the engineer's approval.
- Never change the app in `app/` to make a test pass.
- Never commit to main. Work on a branch.

## When something changes
For a branch, a pull request or a user story, use the `review-change` skill to find the
affected acceptance criteria, then the `plan-regression` skill to choose and run their tests.

## When a test fails
Use the `debug-failing-test` skill. Classify the failure as product defect,
test defect or environment issue before changing anything.

## When you finish
Write what you did, the commands you ran and the results. List anything that
needs the engineer's decision.

## Improving this repository
If you learned something that would have saved time (a step missing from a skill, a
instruction that was unclear), propose it as one line for a skill or for this file. Do not
edit skills or this file yourself; the engineer approves every change to them.

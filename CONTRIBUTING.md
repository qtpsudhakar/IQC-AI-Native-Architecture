# Contributing

Thank you for helping. This is a teaching sample, so small and clear beats complete.

## Before you open a pull request

1. Work on a branch, never on `main`.
2. `npm install` (this also turns on the commit-time quality gate in `.githooks/`).
3. Keep the planted defect: do **not** fix `app/public/app.js` on `main`. It is the demo.
4. Run `npm run typecheck`, `npm run coverage` and `npm test` (expected: 3 passed, 1 failed).
5. New tests: expected values from `docs/features/`, an acceptance criterion tag (`@AC-n`) on every test.
6. New agents or skills: one job each, the fewest tools, and a line in the README table.

## Good contributions

- A clearer acceptance criterion, skill or agent instruction.
- An exercise in `exercises/` that teaches one idea.
- A port of the instructions and skills to another tool (Copilot, Cursor, Codex).

## Please do not

- Add answers or hints about the planted defect anywhere in the repository.
- Add heavy dependencies. The shop and the scripts use Node.js only.

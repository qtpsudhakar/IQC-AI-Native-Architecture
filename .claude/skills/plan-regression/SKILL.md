---
name: plan-regression
description: Use after review-change, to choose and run the regression tests for a change, by the acceptance criteria it affects, and report the result with evidence.
---

# Plan and run the regression for a change

1. Read the impact note in `specs/impact-<short-name>.md`. Use its affected acceptance criteria only.
2. Preview the selection: `npm run regression -- <AC numbers> --list`
   (for example `npm run regression -- 2 7 --list`). Every affected criterion must have at
   least one test in the list; if one has none, stop and report it.
3. When the change is to test code only, also run `npx playwright test --only-changed=main`.
   This does not see changes to the app in `app/`; the AC selection does.
4. Run the selection: `npm run regression -- <AC numbers>`.
5. For every failure, use the `debug-failing-test` skill before changing anything.
6. Add a **Regression** section to the impact note: the command, passed and failed per
   acceptance criterion, the trace path of each failure, and the classification of each failure.
7. End with what needs the engineer's decision.

The full suite (`npm run test:all`) still runs on every commit in CI. This selection is
the fast answer for one change, not a replacement for it.

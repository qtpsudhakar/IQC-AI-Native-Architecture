---
name: debug-failing-test
description: Use when a Playwright test fails, to decide whether it is a product defect, a test defect or an environment issue before changing anything.
---

# Debug a failing test

Evidence first, opinions second. Settle what the evidence settles before you
reason about causes. (Idea credit: DanielRazal/qa-agent-team. See CREDITS.md.)

1. Re-run only the failing test:
   `npx playwright test tests/<file>.spec.ts -g "<test name>"`
   - **Passes on the re-run?** It is **flaky**. Stop here and report it as flaky,
     with both results. Do not change anything.
   - **Error says a locator matched 0 elements?** It is probably **locator
     drift** (a test defect). Confirm on the live page before fixing.
2. Open the trace: `npx playwright show-trace test-results/<folder>/trace.zip`.
   Note the failing step, the expected value and the received value.
3. Look up the expected value in `docs/features/`. Do the arithmetic yourself.
4. Classify the failure:
   - **Product defect**: the app does not follow `docs/features/`. The test is right.
   - **Test defect**: the locator, wait or test data is wrong. The app is right.
   - **Environment issue**: the app did not start, the page did not load.
5. Act on the classification:
   - Product defect: **do NOT change the test.** Use the `write-bug-report` skill.
   - Test defect: fix the locator or the wait only. Never an `expect(...)` line.
   - Environment issue: report it; do not change code.
6. Write a short note: test name, classification, evidence (expected, received,
   trace path, the acceptance criterion in docs/features), and what you changed (or "nothing").

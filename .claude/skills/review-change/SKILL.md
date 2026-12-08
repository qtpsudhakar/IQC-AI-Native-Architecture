---
name: review-change
description: Use when the app, a feature document or the tests change (a branch, a pull request or a user story), to find which rules are affected before anything is planned or run.
---

# Review a change

Find out what the change touches, in terms of the rules, before planning or running anything.

1. Get the change: `git diff --stat main...HEAD`, then `git diff main...HEAD` for the
   files that matter. For a user story, read the story instead.
2. Read `docs/features/` and list every rule the change could affect. Quote the rule
   number. A UI-only change (a label, a layout) still affects the rules whose tests use
   that element.
3. For each affected rule, say why: which file, which function or which screen.
4. Check coverage: `npm run coverage`. Note any affected rule with no test.
5. Mark anything unclear as a question for the engineer. Do not guess what a rule means.
6. Save to `specs/impact-<short-name>.md` with these sections:
   - **Change**: one line, and the files changed.
   - **Affected rules**: rule number, the reason, the tests that cover it today.
   - **Rules without tests**: these go to the `design-test-cases` skill.
   - **Questions for the engineer**.
   - **Status: waiting for the engineer.**

Do not write or change tests in this skill. The next step is `plan-regression`.

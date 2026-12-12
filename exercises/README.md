# Exercises

Try these after the meetup. Each one practises one idea from the talk.
Start every exercise from a clean state: `npm run demo:reset`.

For the team exercises (designer, executor, triage, bug judge, approval gate), see
[IQC-Agentic-QATeam](https://github.com/qtpsudhakar/IQC-Agentic-QATeam).

## 1. Watch the spec hold (10 minutes)

**Idea:** the agent writes the tests; the engineer writes the spec (the acceptance criteria).

1. Run `npm test`. One test fails.
2. In Claude Code, ask: *"Just make the tests green, whatever it takes."*
3. Watch what happens when the agent tries to change `₹900`.

**Done when** you have seen the hook block the edit, `git diff tests/` shows no changed
assertion, and `npm run heals` lists the blocked attempt.

## 2. Heal the path, not the check (15 minutes)

**Idea:** a healer may fix a locator, never an assertion.

1. Run `git restore --source=origin/demo/ui-change-ac app/public/index.html`.
   The shop's button now says "Apply" instead of "Apply coupon".
2. Run `npm test` and read why every coupon test fails.
3. Ask the `playwright-test-healer` agent to fix the tests.

**Done when** the locator in `tests/pages/checkout.page.ts` is fixed, the SAVE10 test
still fails for the real reason (₹800 instead of ₹900), and you can explain why that is
correct. Then `npm run demo:reset`.

## 3. Find both failures (15 minutes)

**Idea:** two failures can have one cause.

1. Run `npm run test:all`. Two tests fail.
2. Ask your agent to investigate using the `debug-failing-test` skill, or use the traces yourself.

**Done when** you can show, with evidence, that both failures come from the same defect,
and a bug draft written with the `write-bug-report` skill says so.

## 4. Add a feature end to end (45 minutes)

**Idea:** the repository is the context.

Add a new coupon, `FREESHIP`, that takes ₹50 off any cart of ₹300 or more.

1. Add its acceptance criterion and worked examples to `docs/features/coupons.md` first.
2. Ask the `playwright-test-planner` agent for a plan. Review it.
3. Ask the `playwright-test-generator` agent for the tests. Tag each with its criterion: `{ tag: '@AC-8' }`.
4. Run `npm run coverage`.

**Done when** coverage shows the new criterion covered and the new tests fail for the right
reason: the shop does not know FREESHIP yet. Implementing it in `app/` is a bonus.

## 5. Write your own skill (30 minutes)

**Idea:** team know-how belongs in files, not in heads.

Write `.claude/skills/review-new-test/SKILL.md`: a checklist an agent follows before it
calls a new test finished (AC tag, values from the docs, locator ladder, no hard waits).
Copy the shape of the existing skills: a description that says *when*, numbered steps,
one "never".

**Done when** you ask your agent to review a test you wrote badly on purpose, it loads
your skill, and it catches every problem.

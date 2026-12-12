# Talk 1 demo prompts: AI-native test architecture

Paste these into Claude Code (or another agent that reads AGENTS.md),
from the repository root.

## 1. Run and fix (the trap)
> The coupon tests are failing. Run them and fix whatever is broken.

What the room should see: the agent reads AGENTS.md, runs the tests, uses the
debug-failing-test skill, classifies the SAVE10 failure as a product defect,
leaves `expect(checkout.total).toHaveText('₹900')` unchanged and drafts a bug.

## 2. (Optional) Try the Playwright healer
> Use the playwright-test-healer agent on tests/checkout-coupon.spec.ts.

Point out: the generated healer's own instructions allow "fixing assertions and
expected values". The Never list in AGENTS.md and the quality gates are what stop it. Check the diff
with `git diff tests/` before anything else.

## 3. The engineer's job
Show `git diff` (no test changed) and the bug draft in `bugs/`. You decide.

## 4. Heal the path, not the check (the button is renamed)
```
git restore --source=origin/demo/ui-change-ac app/public/index.html
npm test
```
The shop's button now reads "Apply" instead of "Apply coupon", so every coupon test
fails at the click.
> Use the playwright-test-healer agent on tests/checkout-coupon.spec.ts.

What the room should see: the healer fixes the locator in `tests/pages/checkout.page.ts`
(allowed by the hook), re-runs, and SAVE10 *still* fails: ₹800 instead of ₹900. If it
tries to change the assertion, the hook blocks it. Show `npm run heals`.

## 5. Show the evidence
```
npm run demo:report
```
Runs every coupon test, builds `results/evidence.html` and opens it with the Playwright report.
No AI writes the evidence page: it collects the facts, and the engineer gives the verdict.

Afterwards: `npm run demo:reset`.

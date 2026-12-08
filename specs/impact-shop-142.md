# Impact note: SHOP-142 (SAVE10 coupon at checkout)

## Change
User story SHOP-142: "As a shopper, I want the SAVE10 coupon to take 10% off my order, so I pay less at checkout."
No code diff: this is a user story. Files changed: none (story only).

## Affected acceptance criteria
Source: `docs/features/coupons.md`. Coverage today (`npm run coverage`): 0 of 7 criteria covered, 0 tests.

| AC | Why SHOP-142 affects it | Tests today |
|----|-------------------------|-------------|
| AC-1 | SAVE10 is a percentage coupon (line 20): discount = subtotal × 10%, rounded to the nearest rupee (line 29). | none |
| AC-2 | The 10% must be applied once; total = subtotal − discount (line 30). | none |
| AC-3 | Worked example line 48: SAVE10 then FLAT100, FLAT100 replaces SAVE10. | none |
| AC-4 | SAVE10 has a minimum subtotal of ₹500 (line 20); below it the message is "Add items worth ₹500 to use this coupon." (lines 32-33, worked example line 46). | none |
| AC-7 | Worked example line 49: SAVE10, then add Wireless mouse, discount recalculated to ₹150. | none |

Not affected by SAVE10 directly: AC-5 (EXPIRED20), AC-6 (unknown code).

## Acceptance criteria without tests
AC-1, AC-2, AC-3, AC-4, AC-7 (all of them; there are no coupon tests yet). These go to the
`design-test-cases` skill: see `specs/coupons.md`.

## Questions for the engineer
See `specs/coupons.md`, "Questions for the engineer" (one list for both notes).

**Status: waiting for the engineer.**

# Impact: SHOP-142 (SAVE10 coupon takes 10% off)

## Change
User story SHOP-142: "As a shopper, I want the SAVE10 coupon to take 10% off my order, so I pay
less at checkout." No code diff; the story is the change. Files: none changed yet. Spec:
`docs/features/coupons.md`.

## Affected acceptance criteria
| AC | Reason | Tests today |
|----|--------|-------------|
| AC-1 | SAVE10 is a percentage coupon: discount = subtotal × 10%, rounded to the nearest rupee (coupons.md line 29) | none |
| AC-2 | Total = subtotal − discount, coupon applied once (line 30) | none |
| AC-3 | Applying SAVE10 then another code (or the reverse) replaces it (line 31) | none |
| AC-4 | SAVE10 has a ₹500 minimum subtotal; rejection message (lines 20, 32-33) | none |
| AC-7 | Adding items after SAVE10 recalculates the discount (line 36) | none |

AC-5 (expired) and AC-6 (unknown code) are not about SAVE10. They are in the same feature
document, so the plan proposes them as well, pending the engineer's scope decision (Question 1).

## Acceptance criteria without tests
`npm run coverage`: 0 of 7 acceptance criteria covered by 0 tests. All of AC-1 to AC-7 go to the
`design-test-cases` skill (see `specs/coupons.md`).

## Questions for the engineer
See `specs/coupons.md`, "Questions for the engineer".

**Status: waiting for the engineer.**

# Impact: SHOP-142 (SAVE10 coupon takes 10% off)

## Change
User story SHOP-142: "As a shopper, I want the SAVE10 coupon to take 10% off my order,
so I pay less at checkout." No code diff; this is a story. Files changed: none.
Feature document: `docs/features/coupons.md`.

## Affected acceptance criteria
SAVE10 is defined at `docs/features/coupons.md:20` (Percentage, 10%, minimum subtotal ₹500, Active).

| AC | Why it is affected | Tests that cover it today |
|----|--------------------|---------------------------|
| AC-1 (line 29) | SAVE10 is a percentage coupon: discount = subtotal × 10%, rounded to the nearest rupee. | none |
| AC-2 (line 30) | Total = subtotal − discount, applied once (applying SAVE10 twice must not double the discount). | none |
| AC-3 (line 31) | SAVE10 can be replaced by another coupon (worked example line 48: SAVE10 then FLAT100). | none |
| AC-4 (line 32-33) | SAVE10 has a ₹500 minimum; below it the rejection message applies (worked example line 46). | none |
| AC-7 (line 36) | Adding items after SAVE10 recalculates 10% on the new subtotal (worked example line 49). | none |

Not affected by SAVE10 directly: AC-5 (expired coupon, EXPIRED20) and AC-6 (unknown code).

## Acceptance criteria without tests
`npm run coverage` reports 0 of 7 criteria covered, 0 tests. All affected criteria
(AC-1, AC-2, AC-3, AC-4, AC-7) go to the `design-test-cases` skill: see `specs/coupons.md`.

## Questions for the engineer
See `specs/coupons.md`, "Questions for the engineer".

## Status: waiting for the engineer.

# Impact: SHOP-142 (SAVE10 takes 10% off the order)

## Change
Story SHOP-142: "As a shopper, I want the SAVE10 coupon to take 10% off my order, so I pay less at checkout."
Files changed (per the story): `app/public/app.js`, functions `applyCoupon` and `recalc`.
Note: `git diff main...HEAD -- app/public/app.js` shows only a comment change (line 2), so the
review below is based on the code of `applyCoupon` and `recalc` as it stands on this branch.

## Affected acceptance criteria
Source: `docs/features/coupons.md`. `npm run coverage`: 0 of 7 criteria have a test today.

| AC | Reason | Tests today |
|----|--------|-------------|
| AC-1 Discount = subtotal × percentage, rounded | `applyCoupon`, percent branch (lines 44-47) calculates the SAVE10 discount. Line 47 (`state.discount += state.subtotal - state.total`) adds the discount a second time, so the shown discount would be ₹200 for a ₹1000 subtotal; the spec says ₹100. Not yet confirmed in the browser. | none |
| AC-2 Coupon applied once; Total = subtotal − discount | `recalc` (line 18) computes total = subtotal − discount after `applyCoupon` has already set the total (line 46); with line 47 the discount is counted twice, so the total would be ₹800, not ₹900 (worked example: Laptop bag + SAVE10 = ₹900). | none |
| AC-3 One coupon at a time; a new one replaces the old | `applyCoupon` sets `state.coupon` and `state.discount` for the new code; a SAVE10 → FLAT100 switch goes through the changed function. A rejected second code returns early and leaves the old coupon and discount in place. | none |
| AC-4 Below minimum: "Add items worth ₹500 to use this coupon." | `applyCoupon` minimum check (line 39) runs before the changed discount code; SAVE10 is the coupon in the worked example (USB cable, ₹200). | none |
| AC-5 Expired coupon rejected, total unchanged | `applyCoupon` expired check (line 38) is in the changed function; EXPIRED20 is a percentage coupon like SAVE10. | none |
| AC-6 Unknown code rejected | `applyCoupon` unknown-code check (line 37) is in the changed function. | none |
| AC-7 Discount recalculated when items are added | `addItem` re-applies the coupon through `applyCoupon(..., { silent: true })`, then `recalc`; the double-counting on line 47 would also apply here (worked example: Laptop bag, SAVE10, add Wireless mouse = ₹1350; expected ₹150 discount). | none |

## Acceptance criteria without tests
AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7 (all seven). These go to the `design-test-cases` skill.
AC-1, AC-2 and AC-7 are the most directly affected by SHOP-142 and should come first.

## Questions for the engineer
1. `git diff main...HEAD` shows only a comment change in `app/public/app.js`. Is the developer's
   change for SHOP-142 on this branch, or on another branch or commit I should review?
2. Reading the code, line 47 of `applyCoupon` appears to count the SAVE10 discount twice
   (₹200 off ₹1000 instead of ₹100). Should I confirm this in the browser and, if it holds,
   draft a bug with `write-bug-report` after the tests are written?
3. AC-3: when a second code is rejected (for example SAVE10 applied, then HELLO), should the
   first coupon stay applied? The spec does not say; the app currently keeps it.
4. AC-7: once a coupon is applied, should a later change that drops the subtotal below the
   minimum remove the coupon? The spec does not say (the shop has no remove-item action today).

## Status: waiting for the engineer.

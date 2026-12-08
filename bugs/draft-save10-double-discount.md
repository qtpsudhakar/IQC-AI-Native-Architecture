# Bug draft: SAVE10 takes 20% off instead of 10% (percentage discount applied twice)

## Title
SAVE10 gives double the discount: ₹200 off a ₹1000 cart instead of ₹100.

## Acceptance criterion broken
- AC-1 (`docs/features/coupons.md:29`): "Discount for a percentage coupon = subtotal × percentage, rounded to the nearest rupee."
- AC-2 (`docs/features/coupons.md:30`): "A coupon is applied **once**. Total = subtotal − discount."
- AC-7 (`docs/features/coupons.md:36`) is affected too, because the discount is recalculated with the same doubled value.
- SAVE10 = 10% (`docs/features/coupons.md:20`); worked examples at lines 42, 44 and 49.

## Steps to reproduce
1. Open http://localhost:3000.
2. Click "Add Laptop bag".
3. Type SAVE10 in "Coupon code" and click "Apply coupon".

## Expected / Actual
| Case | Expected (spec) subtotal / discount / total | Actual discount |
|------|---------------------------------------------|-----------------|
| Laptop bag + SAVE10 (line 42) | ₹1000 / ₹100 / ₹900 | ₹200 |
| Laptop bag + Wireless mouse + SAVE10 (line 44) | ₹1500 / ₹150 / ₹1350 | ₹300 |
| Laptop bag, SAVE10, then add Wireless mouse (line 49) | ₹1500 / ₹150 / ₹1350 | ₹300 |
| Wireless mouse + SAVE10 (engineer's decision, ₹500 boundary) | ₹500 / ₹50 / ₹450 | ₹100 |
| Laptop bag, SAVE10 applied twice (AC-2) | ₹1000 / ₹100 / ₹900 | ₹200 |

The subtotal is right in every case. The tests stop at the first failing assertion (discount), so
the displayed total was not asserted. Per the code below it would be subtotal − doubled discount (for example ₹800).
FLAT100, EXPIRED20, unknown codes and the SAVE10 minimum-subtotal rejection behave as specified.

## Evidence
Failing tests in `tests/coupons.spec.ts` (failed the same way on a second run, so not flaky):
- "SAVE10 gives 10% off a single item": expected "₹100", received "₹200"
  - trace: `test-results/coupons-Coupons-at-checkou-71b66--gives-10-off-a-single-item-chromium/trace.zip`
- "SAVE10 gives 10% off a two-item cart": expected "₹150", received "₹300"
  - trace: `test-results/coupons-Coupons-at-checkou-9d357-ives-10-off-a-two-item-cart-chromium/trace.zip`
- "SAVE10 applied twice is applied only once": expected "₹100", received "₹200"
  - trace: `test-results/coupons-Coupons-at-checkou-6df32--twice-is-applied-only-once-chromium/trace.zip`
- "SAVE10 is accepted at exactly the ₹500 minimum": expected "₹50", received "₹100"
  - trace: `test-results/coupons-Coupons-at-checkou-148c5-at-exactly-the-₹500-minimum-chromium/trace.zip`
- "Adding an item after SAVE10 recalculates the discount on the new subtotal": expected "₹150", received "₹300"
  - trace: `test-results/coupons-Coupons-at-checkou-5a9af-iscount-on-the-new-subtotal-chromium/trace.zip`
- Screenshots: `test-failed-1.png` in each folder above.

## Likely cause (hypothesis)
`app/public/app.js`, function `applyCoupon`, percentage branch:
```js
state.discount = Math.round(state.subtotal * coupon.value / 100);
state.total = state.subtotal - state.discount;
state.discount += state.subtotal - state.total;   // adds the discount a second time
```
The third line doubles `state.discount`; `recalc()` then sets total = subtotal − doubled discount.

## Severity suggestion
High: every order that uses the headline SAVE10 coupon (SHOP-142) is charged 10% less than it should be,
which loses revenue on every such order. The engineer decides.

## Status: draft, waiting for the engineer.

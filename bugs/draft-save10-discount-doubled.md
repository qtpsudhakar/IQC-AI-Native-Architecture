# Bug draft: SAVE10 takes 20% off instead of 10% (discount applied twice)

## Title
SAVE10 discount is applied twice: a ₹1000 cart gets ₹200 off instead of ₹100.

## Acceptance criterion broken
- AC-2 (docs/features/coupons.md line 30): "A coupon is applied **once**. Total = subtotal − discount."
- AC-1 (line 29): discount = subtotal × percentage (SAVE10 = 10%, line 20).
- Worked examples lines 42, 44, 49 (and the engineer-approved boundary ₹500 / ₹50 / ₹450) are all off by the same factor of 2.

## Steps to reproduce
1. Open http://localhost:3000.
2. Click "Add Laptop bag".
3. Type SAVE10 in "Coupon code" and click "Apply coupon".

## Expected / Actual
| Cart | Expected (spec) | Actual (app) |
|------|-----------------|--------------|
| Laptop bag + SAVE10 | ₹1000 / ₹100 / ₹900 | discount ₹200 |
| Laptop bag + Wireless mouse + SAVE10 | ₹1500 / ₹150 / ₹1350 | discount ₹300 |
| Wireless mouse + SAVE10 (boundary) | ₹500 / ₹50 / ₹450 | discount ₹100 |
| Laptop bag, SAVE10, then add Wireless mouse | ₹1500 / ₹150 / ₹1350 | discount ₹300 |
| Laptop bag, SAVE10 applied twice | ₹1000 / ₹100 / ₹900 | discount ₹200 |

Subtotals are correct. FLAT100, EXPIRED20, unknown code and the below-minimum rejection behave as specified.

## Evidence
Failing tests in `tests/coupons.spec.ts` (run twice, failed both times; not flaky):
- SAVE10 gives 10% off a Laptop bag
- SAVE10 gives 10% off a two-item cart
- Applying SAVE10 twice takes 10% off only once
- SAVE10 is accepted at exactly the ₹500 minimum
- SAVE10 discount is recalculated when an item is added

Traces and screenshots are in `test-results/<test folder>/trace.zip` and `test-failed-1.png`, for example
`test-results/coupons-SAVE10-coupon-SHOP-16a35-at-exactly-the-₹500-minimum-chromium/trace.zip`.

## Likely cause (hypothesis)
`app/public/app.js`, `applyCoupon`, percent branch (lines 45-47): after the discount is computed and
the total set, line 47 `state.discount += state.subtotal - state.total;` adds the discount a second time.

## Severity suggestion
High: every SAVE10 order is charged too little (the shop gives away double the intended discount), and SAVE10 is the subject of story SHOP-142. The engineer decides.

**Status: draft, waiting for the engineer.**

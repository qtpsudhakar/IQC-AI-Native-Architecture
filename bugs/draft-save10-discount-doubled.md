# Bug draft: SAVE10 takes 20% off instead of 10% (discount counted twice)

## 1. Title
SAVE10 coupon gives double the discount: ₹200 off a ₹1000 order instead of ₹100.

## 2. Acceptance criterion broken
From `docs/features/coupons.md`:
- **AC-1**: "Discount for a percentage coupon = subtotal × percentage, rounded to the nearest rupee."
- **AC-2**: "A coupon is applied **once**. Total = subtotal − discount."
- **AC-7**: "When items are added after a coupon, the discount is recalculated on the new subtotal." (The recalculated value is doubled too.)
- Coupon table: SAVE10 = Percentage, 10%, minimum ₹500, Active.

## 3. Steps to reproduce
1. Open http://localhost:3000
2. Click "Add Laptop bag".
3. Type `SAVE10` in "Coupon code" and click "Apply coupon".
4. Read Subtotal, Discount and Total in "Your cart".

## 4. Expected / Actual
| Cart | Subtotal | Expected discount (spec) | Actual discount | Expected total | Actual total |
|------|----------|--------------------------|-----------------|----------------|--------------|
| Laptop bag + SAVE10 | ₹1000 | ₹100 | ₹200 | ₹900 | ₹800 (seen in screenshot) |
| Laptop bag + Wireless mouse + SAVE10 | ₹1500 | ₹150 | ₹300 | ₹1350 | ₹1200 (worked out from the code, not seen) |
| Wireless mouse + SAVE10 | ₹500 | ₹50 | ₹100 | ₹450 | ₹400 (worked out from the code, not seen) |
| Laptop bag, SAVE10 applied twice | ₹1000 | ₹100 | ₹200 | ₹900 | ₹800 (worked out from the code, not seen) |
| Laptop bag, SAVE10, then add Wireless mouse | ₹1500 | ₹150 | ₹300 | ₹1350 | ₹1200 (worked out from the code, not seen) |
| Wireless mouse, SAVE10, then add USB cable | ₹700 | ₹70 | ₹140 | ₹630 | ₹560 (worked out from the code, not seen) |

FLAT100 is correct (₹100 off). The SAVE10 minimum-subtotal check, EXPIRED20 and unknown-code checks behave as the spec says.

## 5. Evidence
Command: `PLAYWRIGHT_BROWSERS_PATH=/tmp/pwb npx playwright test tests/coupons.spec.ts`. Result: 6 failed, 11 passed. It failed the same way when run again with `-g "SAVE10"`, so it is not flaky.

Failing tests (`tests/coupons.spec.ts`):
- `SAVE10 gives 10% off a ₹1000 order` (@AC-1): expected ₹100, received ₹200
  - Trace: `test-results/coupons-SAVE10-gives-10-off-a-₹1000-order-chromium/trace.zip`
  - Screenshot: `test-results/coupons-SAVE10-gives-10-off-a-₹1000-order-chromium/test-failed-1.png` (shows Discount ₹200, Total ₹800)
- `SAVE10 gives 10% off a two-item order` (@AC-1): expected ₹150, received ₹300
- `SAVE10 gives 10% off at exactly the ₹500 minimum` (@AC-1): expected ₹50, received ₹100
- `Applying SAVE10 twice counts it once` (@AC-2): expected ₹100, received ₹200
- `SAVE10 is recalculated after adding an item` (@AC-7): expected ₹150, received ₹300
- `SAVE10 is recalculated after adding an item from the ₹500 minimum` (@AC-7): expected ₹70, received ₹140

Each test has a trace and a screenshot in its own `test-results/<test folder>/`.

## 6. Likely cause (hypothesis)
`app/public/app.js`, function `applyCoupon`, percent branch:
```js
state.discount = Math.round(state.subtotal * coupon.value / 100);
state.total = state.subtotal - state.discount;
state.discount += state.subtotal - state.total;   // line 47: adds the discount a second time
```
Line 47 adds the discount a second time. `recalc()` then sets total = subtotal − (2 × discount). This matches question 2 in `specs/impact-shop-142-save10.md`.

## 7. Severity suggestion
High. Every order that uses SAVE10 is charged too little (the customer gets 20% off instead of 10%). It is money lost on a story (SHOP-142) that is about to be released. The engineer decides.

## 8. Status: draft, waiting for the engineer.

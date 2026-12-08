# Bug draft: SAVE10 (percentage coupon) takes off double the discount

1. **Title**: SAVE10 takes 20% off instead of 10% (percentage discount is counted twice)

2. **Acceptance criterion broken**
   - AC-1 (`docs/features/coupons.md` line 29): "Discount for a percentage coupon = subtotal × percentage, rounded to the nearest rupee."
   - AC-2 (line 30): "A coupon is applied **once**. Total = subtotal − discount."
   - AC-7 (line 36) is affected the same way after an item is added.

3. **Steps to reproduce**
   1. Open http://localhost:3000
   2. Click "Add Laptop bag"
   3. Type SAVE10 in "Coupon code" and click "Apply coupon"

4. **Expected / Actual**
   | Cart | Expected (spec) subtotal / discount / total | Actual |
   |------|------|------|
   | Laptop bag + SAVE10 (line 42) | ₹1000 / ₹100 / ₹900 | ₹1000 / ₹200 / ₹800 |
   | Laptop bag + Wireless mouse + SAVE10 (line 44) | ₹1500 / ₹150 / ₹1350 | discount ₹300 |
   | Wireless mouse + SAVE10 (engineer decision, ₹500 boundary) | ₹500 / ₹50 / ₹450 | discount ₹100 |
   | Laptop bag, SAVE10, add Wireless mouse (line 49) | ₹1500 / ₹150 / ₹1350 | discount ₹300 |
   Message shown: "Coupon SAVE10 applied." FLAT100 is correct (₹100), so only percentage coupons are affected.

5. **Evidence**
   Failing tests in `tests/coupons.spec.ts` (failed on two consecutive runs, not flaky):
   - SAVE10 gives 10% off a ₹1000 laptop bag
   - SAVE10 gives 10% off a two-item cart
   - Applying SAVE10 twice still takes 10% off once
   - SAVE10 is accepted at exactly the ₹500 minimum
   - SAVE10 discount is recalculated when an item is added
   Traces and screenshots: `test-results/coupons-Coupons-at-checkou-*/trace.zip` and `test-failed-1.png`
   (for example `test-results/coupons-Coupons-at-checkou-148c5-at-exactly-the-₹500-minimum-chromium/trace.zip`).

6. **Likely cause (hypothesis)**: `app/public/app.js`, percentage branch of the coupon calculation
   (around lines 44-47): after `state.discount` and `state.total` are computed, the line
   `state.discount += state.subtotal - state.total;` adds the discount a second time.
   The displayed total (₹800) suggests the total is then recomputed from the doubled discount.

7. **Severity suggestion**: High. Every order with SAVE10 is charged too little (revenue loss on the
   main coupon of SHOP-142). The engineer decides.

8. **Status: draft, waiting for the engineer.**

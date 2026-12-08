# Test plan: coupons at checkout (SHOP-142)

Source: `docs/features/coupons.md` (the spec) and `docs/glossary.md`.
Proposed file: `tests/coupons.spec.ts`, using the `checkout` fixture and `CheckoutPage`.
Every expected value below is taken from the spec (line numbers refer to `docs/features/coupons.md`).
Amounts are asserted on `subtotal`, `discount`, `total` (test ids) and the message on `role=status`.

## Acceptance criteria
- AC-1 (line 29): Discount for a percentage coupon = subtotal × percentage, rounded to the nearest rupee.
- AC-2 (line 30): A coupon is applied once. Total = subtotal − discount.
- AC-3 (line 31): Only one coupon at a time. Applying a new one replaces the old one.
- AC-4 (lines 32-33): Below the minimum subtotal the coupon is rejected with "Add items worth ₹<minimum> to use this coupon."
- AC-5 (line 34): An expired coupon is rejected with "This coupon has expired." and the total does not change.
- AC-6 (line 35): An unknown code is rejected with "This coupon code is not valid."
- AC-7 (line 36): When items are added after a coupon, the discount is recalculated on the new subtotal.

## Scenarios

| # | Title | Steps | Expected (subtotal / discount / total, message) | Source | AC |
|---|-------|-------|-----------------------------------------------|--------|----|
| 1 | SAVE10 gives 10% off a ₹1000 laptop bag | Add Laptop bag; apply SAVE10 | ₹1000 / ₹100 / ₹900 | line 42 | AC-1, AC-2 |
| 2 | SAVE10 gives 10% off a two-item cart | Add Laptop bag, Wireless mouse; apply SAVE10 | ₹1500 / ₹150 / ₹1350 | line 44 | AC-1, AC-2 |
| 3 | Applying SAVE10 twice still takes 10% off once | Add Laptop bag; apply SAVE10; apply SAVE10 again | ₹1000 / ₹100 / ₹900 | lines 30, 42 (see Q3) | AC-2 |
| 4 | FLAT100 replaces SAVE10 | Add Laptop bag; apply SAVE10; apply FLAT100 | ₹1000 / ₹100 / ₹900 | line 48 | AC-3 |
| 4b | FLAT100 replaces SAVE10 on a two-item cart | Add Laptop bag, Wireless mouse; apply SAVE10; apply FLAT100 | ₹1500 / ₹100 / ₹1400 | engineer decision 2026-12-08 | AC-3 |
| 5 | SAVE10 is rejected below the ₹500 minimum | Add USB cable; apply SAVE10 | ₹200 / ₹0 / ₹200, "Add items worth ₹500 to use this coupon." | lines 33, 46 | AC-4 |
| 6 | SAVE10 is accepted at exactly the ₹500 minimum (boundary) | Add Wireless mouse; apply SAVE10 | ₹500 / ₹50 / ₹450 | derived from lines 20, 29, 32 (see Q2) | AC-4, AC-1 |
| 7 | An expired coupon is rejected and the total does not change | Add Laptop bag; apply EXPIRED20 | ₹1000 / ₹0 / ₹1000, "This coupon has expired." | lines 34, 45 | AC-5 |
| 8 | An unknown coupon code is rejected | Add Laptop bag; apply HELLO | ₹1000 / ₹0 / ₹1000, "This coupon code is not valid." | lines 35, 47 | AC-6 |
| 9 | SAVE10 discount is recalculated when an item is added | Add Laptop bag; apply SAVE10; add Wireless mouse | ₹1500 / ₹150 / ₹1350 | line 49 | AC-7 |

Main path: 1, 2. Boundary: 6. Rejections: 5, 7, 8.

## Coverage map
| AC | Scenarios |
|----|-----------|
| AC-1 | 1, 2, 6 (rounding not exercised, see Q4) |
| AC-2 | 1, 2, 3 |
| AC-3 | 4, 4b |
| AC-4 | 5, 6 |
| AC-5 | 7 |
| AC-6 | 8 |
| AC-7 | 9 |

## Engineer decisions (2026-12-08)
- Plan approved.
- Scope: cover all of AC-1 to AC-7 (scenarios 1-9, including 7 and 8).
- Boundary: SAVE10 is accepted at exactly ₹500; expect ₹500 / ₹50 / ₹450 (scenario 6).
- AC-3: add scenario 4b, Laptop bag + Wireless mouse, SAVE10 then FLAT100: ₹1500 / ₹100 / ₹1400.
- Rounding (Q4), lower case / spaces (Q6) and success messages (Q5): leave untested, assert totals
  only; they stay open below.
- Q3 (AC-2 "applied once"): not answered separately; scenario 3 runs under the plan's interpretation.

## Questions for the engineer (Q4, Q5, Q6 still open)
1. **Scope.** SHOP-142 names only SAVE10. Should this suite cover only the SAVE10 criteria
   (scenarios 1-6, 9), or all of AC-1 to AC-7 (adds 7 and 8 for EXPIRED20 and HELLO)?
2. **Boundary at ₹500.** AC-4 says "below the minimum" is rejected, so ₹500 exactly should be accepted.
   The spec has no worked example for it; ₹500 / ₹50 / ₹450 is my arithmetic. Do you approve this expected value?
3. **"Applied once" (AC-2).** I read it as: applying SAVE10 twice must not double the discount
   (expect ₹100, not ₹200). Is that the intended meaning, or does it only mean the discount is subtracted once from the total?
4. **Rounding (AC-1).** With the current prices (₹1000, ₹500, ₹200) 10% is always a whole rupee, so
   "rounded to the nearest rupee" cannot be tested through the UI. Accept as untested, or is there a
   product/price we should use? Also, which way does ₹x.50 round?
5. **Message after success.** The spec gives no success message for an accepted coupon. Should the tests
   assert one, or only the amounts?
6. **Case and spaces.** Should "save10" or " SAVE10 " be accepted? The spec is silent, so I have not added a scenario.

Status: approved by the engineer 2026-12-08; tests in `tests/coupons.spec.ts`.

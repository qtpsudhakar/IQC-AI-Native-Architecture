# Test design: coupons at checkout (SHOP-142, SAVE10)

Story: SHOP-142, "As a shopper, I want the SAVE10 coupon to take 10% off my order, so I pay less at checkout."
Source of expected values: `docs/features/coupons.md` (line numbers below), terms from `docs/glossary.md`.
Planned test file: `tests/coupons.spec.ts`, using `test`/`expect` from `tests/fixtures.ts` and `CheckoutPage`
(`tests/pages/checkout.page.ts`: `addItem`, `applyCoupon`, `subtotal`, `discount`, `total`, `couponMessage`).

## Acceptance criteria (copied, not invented)
- AC-1 (line 29): Discount for a percentage coupon = subtotal × percentage, rounded to the nearest rupee.
- AC-2 (line 30): A coupon is applied once. Total = subtotal − discount.
- AC-3 (line 31): Only one coupon at a time. Applying a new one replaces the old one.
- AC-4 (lines 32-33): Below the minimum subtotal the coupon is rejected with "Add items worth ₹<minimum> to use this coupon."
- AC-5 (line 34): Expired coupon rejected with "This coupon has expired.", total unchanged. (not SAVE10; see question 4)
- AC-6 (line 35): Unknown code rejected with "This coupon code is not valid." (not SAVE10; see question 4)
- AC-7 (line 36): Items added after a coupon: discount recalculated on the new subtotal.

SAVE10 data (line 20): Percentage, 10%, minimum subtotal ₹500, Active.

## Scenarios

| # | Title (test name) | Steps | Expected (from docs) | AC | Source |
|---|-------------------|-------|----------------------|----|--------|
| S1 | SAVE10 gives 10% off a Laptop bag | Add Laptop bag; apply SAVE10 | Subtotal ₹1000, Discount ₹100, Total ₹900 | AC-1, AC-2 | line 42 |
| S2 | SAVE10 gives 10% off a two-item cart | Add Laptop bag, Wireless mouse; apply SAVE10 | Subtotal ₹1500, Discount ₹150, Total ₹1350 | AC-1, AC-2 | line 44 |
| S3 | Applying SAVE10 twice takes 10% off only once | Add Laptop bag; apply SAVE10; apply SAVE10 again | Subtotal ₹1000, Discount ₹100, Total ₹900 | AC-2 | line 30 + line 42 (derived; question 5) |
| S4 | SAVE10 is rejected below the ₹500 minimum | Add USB cable; apply SAVE10 | Message "Add items worth ₹500 to use this coupon."; Subtotal ₹200, Discount ₹0, Total ₹200 | AC-4 | lines 20, 32-33, 46 |
| S5 | SAVE10 is accepted at exactly the ₹500 minimum (boundary) | Add Wireless mouse; apply SAVE10 | Subtotal ₹500, Discount ₹50, Total ₹450 | AC-4, AC-1 | lines 20, 29, 32 (derived; question 2) |
| S6 | FLAT100 replaces SAVE10 | Add Laptop bag; apply SAVE10; apply FLAT100 | Subtotal ₹1000, Discount ₹100, Total ₹900 | AC-3 | line 48 |
| S7 | SAVE10 discount is recalculated when an item is added | Add Laptop bag; apply SAVE10; add Wireless mouse | Subtotal ₹1500, Discount ₹150, Total ₹1350 | AC-7 | line 49 |
| S6b | FLAT100 replaces SAVE10 on a two-item cart | Add Laptop bag, Wireless mouse; apply SAVE10; apply FLAT100 | Subtotal ₹1500, Discount ₹100, Total ₹1400 | AC-3 | line 31 (engineer decision, 2026-12-08) |
| S8 | An expired coupon is rejected and the total does not change | Add Laptop bag; apply EXPIRED20 | Message "This coupon has expired."; Subtotal ₹1000, Discount ₹0, Total ₹1000 | AC-5 | lines 22, 34, 45 |
| S9 | An unknown coupon code is rejected | Add Laptop bag; apply HELLO | Message "This coupon code is not valid."; Subtotal ₹1000, Discount ₹0, Total ₹1000 | AC-6 | lines 35, 47 |

Note on S6: FLAT100 alone on a Laptop bag also gives ₹100, so S6 cannot tell "replaced" from "SAVE10 kept".
The worked example (line 48) is kept as written; question 6 proposes a stronger variant.

## Coverage table

| AC | Scenarios |
|----|-----------|
| AC-1 | S1, S2, S5 |
| AC-2 | S1, S2, S3 |
| AC-3 | S6, S6b |
| AC-4 | S4, S5 |
| AC-5 | S8 |
| AC-6 | S9 |
| AC-7 | S7 |

## Engineer decisions (2026-12-08)
- Scope: cover all of AC-1 to AC-7 (adds S8 for AC-5, S9 for AC-6).
- Boundary (old Q2): SAVE10 is accepted at exactly ₹500: expect ₹500 / ₹50 / ₹450 (S5).
- AC-3 (old Q6): add S6b, Laptop bag + Wireless mouse, SAVE10 then FLAT100: ₹1500 / ₹100 / ₹1400.
- Spec over story (old Q1) and SAVE10 twice (old Q5): approved as planned.
- Rounding, lower case and success messages: left untested, totals only; kept as open questions below.

## Open questions for the engineer
1. Rounding (AC-1): every product price is a multiple of ₹100, so the rounding rule cannot be exercised. Test data with an odd price needed?
2. Case and spaces ("save10", " SAVE10 "): not in the spec; untested.
3. Success message for an applied coupon: not in the spec; untested (totals asserted instead).

Status: approved by the engineer on 2026-12-08; tests in `tests/coupons.spec.ts`.

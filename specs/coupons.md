# Test plan: coupons at checkout (SHOP-142, SAVE10)

Source: `docs/features/coupons.md` (the spec) and `docs/glossary.md`.
Story: SHOP-142, "As a shopper, I want the SAVE10 coupon to take 10% off my order, so I pay less at checkout."
Impact note: `specs/impact-shop-142.md`.

## Acceptance criteria (from docs/features/coupons.md, lines 29-36)

- AC-1: Discount for a percentage coupon = subtotal × percentage, rounded to the nearest rupee.
- AC-2: A coupon is applied once. Total = subtotal − discount.
- AC-3: Only one coupon at a time. Applying a new one replaces the old one.
- AC-4: Below the minimum subtotal the coupon is rejected with "Add items worth ₹<minimum> to use this coupon."
- AC-5: An expired coupon is rejected with "This coupon has expired." and the total does not change. (not SAVE10; out of scope, see Q1)
- AC-6: An unknown code is rejected with "This coupon code is not valid." (not SAVE10; out of scope, see Q1)
- AC-7: When items are added after a coupon, the discount is recalculated on the new subtotal.

SAVE10 data: Percentage, 10%, minimum subtotal ₹500, Active (`docs/features/coupons.md:20`).

## Scenarios

All scenarios start on http://localhost:3000 with an empty cart (checkout fixture).
Values are read from the elements Subtotal, Discount, Total and the coupon status message.

### S1. SAVE10 gives 10% off a single item (main path) — AC-1, AC-2
- Steps: add Laptop bag; apply SAVE10.
- Expected: Subtotal ₹1000, Discount ₹100, Total ₹900.
- Source: worked example, `docs/features/coupons.md:42`.

### S2. SAVE10 gives 10% off a two-item cart — AC-1, AC-2
- Steps: add Laptop bag; add Wireless mouse; apply SAVE10.
- Expected: Subtotal ₹1500, Discount ₹150, Total ₹1350.
- Source: worked example, `docs/features/coupons.md:44`.

### S3. SAVE10 applied twice is applied only once — AC-2
- Steps: add Laptop bag; apply SAVE10; apply SAVE10 again.
- Expected: Subtotal ₹1000, Discount ₹100, Total ₹900 (not ₹200 / ₹800).
- Source: AC-2 (`docs/features/coupons.md:30`) with the values of line 42.

### S4. SAVE10 below the minimum subtotal is rejected (rejection) — AC-4
- Steps: add USB cable; apply SAVE10.
- Expected: message "Add items worth ₹500 to use this coupon."; Subtotal ₹200, Discount ₹0, Total ₹200.
- Source: AC-4 (`docs/features/coupons.md:32-33`), worked example line 46.

### S5. SAVE10 at exactly the minimum subtotal is accepted (boundary) — AC-1, AC-4
- Steps: add Wireless mouse (₹500); apply SAVE10.
- Expected (derived, not a worked example): Subtotal ₹500, Discount ₹50, Total ₹450.
- Source: AC-4 says "Below the minimum" is rejected, so ₹500 itself is read as allowed. **Needs confirmation (Q2).**

### S6. Adding an item after SAVE10 recalculates the discount — AC-7
- Steps: add Laptop bag; apply SAVE10; add Wireless mouse.
- Expected: Subtotal ₹1500, Discount ₹150, Total ₹1350.
- Source: worked example, `docs/features/coupons.md:49`.

### S7. FLAT100 replaces SAVE10 — AC-3
- Steps: add Laptop bag; apply SAVE10; apply FLAT100.
- Expected: Subtotal ₹1000, Discount ₹100, Total ₹900 (one coupon only, not ₹200 off).
- Source: worked example, `docs/features/coupons.md:48`.
- Note: with Laptop bag alone both coupons give ₹100, so this example cannot tell which coupon is active.
  A stronger variant (Q4): Laptop bag + Wireless mouse, SAVE10 then FLAT100 → Subtotal ₹1500,
  Discount ₹100, Total ₹1400 (derived from AC-3 and the FLAT100 row, line 21; not a worked example).

### S8. FLAT100 replaces SAVE10 on a two-item cart — AC-3 (approved by the engineer, Q4)
- Steps: add Laptop bag; add Wireless mouse; apply SAVE10; apply FLAT100.
- Expected: Subtotal ₹1500, Discount ₹100, Total ₹1400.
- Source: AC-3 (line 31) and FLAT100 row (line 21); values approved by the engineer.

### S9. An expired coupon is rejected and the total does not change — AC-5 (added, Q1)
- Steps: add Laptop bag; apply EXPIRED20.
- Expected: message "This coupon has expired."; Subtotal ₹1000, Discount ₹0, Total ₹1000.
- Source: AC-5 (line 34), worked example line 45.

### S10. An unknown code is rejected — AC-6 (added, Q1)
- Steps: add Laptop bag; apply HELLO.
- Expected: message "This coupon code is not valid."; Subtotal ₹1000, Discount ₹0, Total ₹1000.
- Source: AC-6 (line 35), worked example line 47.

## Coverage table

| AC | Scenarios |
|----|-----------|
| AC-1 | S1, S2, S5 |
| AC-2 | S1, S2, S3 |
| AC-3 | S7, S8 |
| AC-4 | S4, S5 |
| AC-5 | S9 |
| AC-6 | S10 |
| AC-7 | S6 |

## Engineer's decisions (2026-12-08)

- Q1 Scope: cover all of AC-1 to AC-7. Added S9 (AC-5) and S10 (AC-6).
- Q2 Boundary: SAVE10 is accepted at exactly ₹500. S5 expects ₹500 / ₹50 / ₹450.
- Q4 AC-3: add the variant Laptop bag + Wireless mouse, SAVE10 then FLAT100, expecting
  ₹1500 / ₹100 / ₹1400 (S8), alongside S7.
- Q3 Rounding, Q5 success messages, Q6 lower case: left untested; assert totals only.
  These stay open questions below.

Planned file: `tests/coupons.spec.ts`, one test per scenario, tagged with its AC(s), using
`tests/fixtures.ts` and `tests/pages/checkout.page.ts` (no new page-object methods needed).

## Questions for the engineer

1. Scope: SHOP-142 names only SAVE10. Should this suite also cover AC-5 (EXPIRED20) and AC-6
   (unknown code), so `npm run coverage` reaches 7 of 7, or leave them for another story?
2. Boundary (S5): is the ₹500 minimum inclusive (₹500 accepted with ₹50 off)? AC-4 says "Below
   the minimum", but there is no worked example at exactly ₹500. May I use the expected values
   ₹500 / ₹50 / ₹450?
3. Rounding (AC-1): with the current catalogue every 10% discount is a whole rupee, so "rounded to
   the nearest rupee" cannot be tested (no ₹0.50 case). Do you want a test for it (needs a product
   price the spec does not have), or accept it as untestable for now? Also, how should .5 round?
4. AC-3 (S7): the worked example (line 48) cannot distinguish SAVE10 from FLAT100 on a ₹1000 cart.
   May I add the derived variant (₹1500 / ₹100 / ₹1400) as well, or instead?
5. A successful SAVE10 has no success message in the spec. Should the tests assert any message
   on success (for example, that the status is empty), or only the totals?
6. Case and spaces: should "save10" or " SAVE10 " be accepted? The spec does not say; I will not
   test it unless you add it to the spec.

Questions 1, 2 and 4 are decided (see "Engineer's decisions"). Questions 3, 5 and 6 stay open.

## Status: approved by the engineer (2026-12-08), tests in `tests/coupons.spec.ts`

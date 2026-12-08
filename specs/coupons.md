# Test design: Coupons at checkout

Source: `docs/features/coupons.md` (AC-1 to AC-7) and `docs/glossary.md`.
Story: SHOP-142 (SAVE10 takes 10% off the order). Impact note: `specs/impact-shop-142-save10.md`.
Coverage today (`npm run coverage`): 0 of 7 criteria covered by 0 tests.

Engineer's answers to the impact note, applied here:
1. The code is reviewed as it is on this branch.
2. The suspected double discount (line 47 of `applyCoupon`) is confirmed only once these tests exist.
   No scenario below assumes the app's current behaviour; every expected value comes from the spec.
3. What happens to the first coupon when a second code is rejected is not part of SHOP-142.
   It stays open for the product owner. No scenario below assumes either answer.
4. A coupon when the subtotal later drops below the minimum is out of scope. No scenario for it.

Expected values are marked:
- **WE**: copied from a worked example in `docs/features/coupons.md`.
- **Derived**: calculated from the acceptance criteria and the products and coupon tables
  (no worked example has this cart). Listed under "Questions for the engineer" for approval.

## Acceptance criteria

- AC-1: Discount for a percentage coupon = subtotal × percentage, rounded to the nearest rupee.
- AC-2: A coupon is applied once. Total = subtotal − discount.
- AC-3: Only one coupon at a time. Applying a new one replaces the old one.
- AC-4: Below the minimum subtotal the coupon is rejected with "Add items worth ₹<minimum> to use this coupon."
- AC-5: An expired coupon is rejected with "This coupon has expired." and the total does not change.
- AC-6: An unknown code is rejected with "This coupon code is not valid."
- AC-7: When items are added after a coupon, the discount is recalculated on the new subtotal.

Unclear points are listed under "Questions for the engineer". No criteria were added.

## Scenarios

All scenarios start on the checkout page with an empty cart (fixture `checkout`).
"Add X" = button "Add X". "Apply C" = fill "Coupon code" with C, click "Apply coupon".
Checked values: Subtotal, Discount, Total and the coupon message (role `status`).

### AC-1 Percentage discount

| ID | Title | Steps | Expected | Source |
|----|-------|-------|----------|--------|
| S-01 | SAVE10 gives 10% off a ₹1000 order | Add Laptop bag; Apply SAVE10 | Subtotal ₹1000, Discount ₹100, Total ₹900 | WE row 1 |
| S-02 | SAVE10 gives 10% off a two-item order | Add Laptop bag; Add Wireless mouse; Apply SAVE10 | Subtotal ₹1500, Discount ₹150, Total ₹1350 | WE row 3 |
| S-03 | SAVE10 at exactly the ₹500 minimum (boundary) | Add Wireless mouse; Apply SAVE10 | Subtotal ₹500, Discount ₹50, Total ₹450 | Derived (AC-1, AC-2, AC-4: ₹500 is not below the minimum) |

Rejection for AC-1: covered by S-09 (below minimum), S-12 (expired percentage coupon).
Rounding: not reachable with today's products (see question 2).

### AC-2 Applied once; Total = subtotal − discount

| ID | Title | Steps | Expected | Source |
|----|-------|-------|----------|--------|
| S-04 | FLAT100 takes ₹100 off | Add Laptop bag; Apply FLAT100 | Subtotal ₹1000, Discount ₹100, Total ₹900 | WE row 2 |
| S-05 | Applying SAVE10 twice counts it once | Add Laptop bag; Apply SAVE10; Apply SAVE10 | Subtotal ₹1000, Discount ₹100, Total ₹900 | Derived (AC-2 "applied once", AC-3) |
| S-06 | FLAT100 at exactly the ₹500 minimum (boundary) | Add Wireless mouse; Apply FLAT100 | Subtotal ₹500, Discount ₹100, Total ₹400 | Derived (AC-2, AC-4) |

S-01 and S-02 also check Total = subtotal − discount for SAVE10.
Rejection for AC-2: covered by S-09, S-12, S-14 (Total = subtotal when Discount is ₹0).

### AC-3 One coupon at a time

| ID | Title | Steps | Expected | Source |
|----|-------|-------|----------|--------|
| S-07 | FLAT100 replaces SAVE10 | Add Laptop bag; Apply SAVE10; Apply FLAT100 | Subtotal ₹1000, Discount ₹100, Total ₹900 | WE row 7 |
| S-08 | FLAT100 replaces SAVE10 when the discounts differ | Add Laptop bag; Add Wireless mouse; Apply SAVE10; Apply FLAT100 | Subtotal ₹1500, Discount ₹100, Total ₹1400 | Derived (AC-3) |

S-07 tells "replace" from "stack" (stacking would give ₹200 / ₹800), but SAVE10 and FLAT100 both
give ₹100 on ₹1000, so it cannot tell "replaced" from "kept SAVE10". S-08 can (kept SAVE10 = ₹150 / ₹1350).
Rejection for AC-3 (a second code rejected after a valid one): **not designed**. It depends on
open question 3 for the product owner.

### AC-4 Below the minimum subtotal

| ID | Title | Steps | Expected | Source |
|----|-------|-------|----------|--------|
| S-09 | SAVE10 rejected below ₹500 | Add USB cable; Apply SAVE10 | Message "Add items worth ₹500 to use this coupon."; Subtotal ₹200, Discount ₹0, Total ₹200 | WE row 5 |
| S-10 | FLAT100 rejected below ₹500 | Add USB cable; Apply FLAT100 | Message "Add items worth ₹500 to use this coupon."; Subtotal ₹200, Discount ₹0, Total ₹200 | Derived (AC-4, coupon table) |

Boundary for AC-4: S-03 and S-06 (₹500 is accepted).

### AC-5 Expired coupon

| ID | Title | Steps | Expected | Source |
|----|-------|-------|----------|--------|
| S-11 | EXPIRED20 rejected, total unchanged | Add Laptop bag; Apply EXPIRED20 | Message "This coupon has expired."; Subtotal ₹1000, Discount ₹0, Total ₹1000 | WE row 4 |
| S-12 | EXPIRED20 rejected for expiry on a small order (no minimum) | Add USB cable; Apply EXPIRED20 | Message "This coupon has expired."; Subtotal ₹200, Discount ₹0, Total ₹200 | Derived (AC-5; EXPIRED20 has no minimum, so the expiry message applies, not the minimum message) |

Not designed: EXPIRED20 after a valid coupon. It depends on open question 3.

### AC-6 Unknown code

| ID | Title | Steps | Expected | Source |
|----|-------|-------|----------|--------|
| S-13 | Unknown code HELLO rejected | Add Laptop bag; Apply HELLO | Message "This coupon code is not valid."; Subtotal ₹1000, Discount ₹0, Total ₹1000 | WE row 6 |
| S-14 | Unknown code rejected on a small order (not the minimum message) | Add USB cable; Apply HELLO | Message "This coupon code is not valid."; Subtotal ₹200, Discount ₹0, Total ₹200 | Derived (AC-6) |

Not designed: lower-case "save10", empty code, spaces around the code (see question 4).

### AC-7 Recalculate when items are added

| ID | Title | Steps | Expected | Source |
|----|-------|-------|----------|--------|
| S-15 | SAVE10 recalculated after adding an item | Add Laptop bag; Apply SAVE10; Add Wireless mouse | Subtotal ₹1500, Discount ₹150, Total ₹1350 | WE row 8 |
| S-16 | SAVE10 recalculated from the ₹500 minimum (boundary) | Add Wireless mouse; Apply SAVE10; Add USB cable | Subtotal ₹700, Discount ₹70, Total ₹630 | Derived (AC-1, AC-7) |
| S-17 | FLAT100 stays ₹100 after adding an item | Add Laptop bag; Apply FLAT100; Add Wireless mouse | Subtotal ₹1500, Discount ₹100, Total ₹1400 | Derived (AC-7, flat amount) |

Not designed: a later change that drops the subtotal below the minimum (out of scope, answer 4);
a rejected coupon followed by adding items (see question 5).

## Coverage table

| AC | Main path | Boundary | Rejection |
|----|-----------|----------|-----------|
| AC-1 | S-01, S-02 | S-03 | via S-09, S-12 |
| AC-2 | S-04, S-05 (also S-01, S-02) | S-06 | via S-09, S-12, S-14 |
| AC-3 | S-07, S-08 | (none) | not designed: open question 3 |
| AC-4 | S-09, S-10 | S-03, S-06 | S-09, S-10 |
| AC-5 | S-11 | S-12 | S-11, S-12 |
| AC-6 | S-13 | S-14 | S-13, S-14 |
| AC-7 | S-15, S-17 | S-16 | (none) |

17 scenarios; every AC has at least one. 8 use worked-example values (S-01, S-02, S-04, S-07,
S-09, S-11, S-13, S-15); 9 use derived values.

SHOP-142 first: S-01, S-02, S-03, S-05, S-15, S-16 exercise the SAVE10 percentage path
(`applyCoupon` lines 44-47 and `recalc`). After approval they are the first tests to write; once they
run, the result confirms or rules out the suspected double discount (answer 2).

## Plan for the tests (after approval)

- File: `tests/coupons.spec.ts` (named after the feature, as in `tests/AGENTS.md`).
- `test` and `expect` from `tests/fixtures.ts`; steps through `CheckoutPage` (`addItem`, `applyCoupon`).
- Each test tagged with its AC, e.g. `{ tag: '@AC-1' }`; every test asserts Total (and Discount and the
  message where the scenario has one).

## Questions for the engineer

1. Derived values: approve the expected values of S-03, S-05, S-06, S-08, S-10, S-12, S-14, S-16, S-17.
   They follow from the criteria but have no worked example. In particular, S-03 and S-06 assume a
   subtotal of exactly ₹500 is accepted ("below the minimum" read as less than ₹500).
2. AC-1 rounding: with today's prices (₹1000, ₹500, ₹200) 10% is always a whole rupee, so rounding
   cannot be tested. Should a test product or coupon be added to the spec, or is rounding left untested?
3. Open for the product owner (your answer 3): when a second code is rejected after a valid coupon,
   does the first coupon stay? Note: AC-5 says "the total does not change" for an expired coupon, which
   may bear on this. No AC-3 rejection scenario until it is decided.
4. AC-6: the spec does not say whether codes are case-insensitive ("save10") or trimmed, or what an
   empty code does. Leave these out, or ask the product owner?
5. AC-7: if a coupon was rejected below the minimum (S-09) and items are then added to reach ₹500,
   is the coupon applied? The spec does not say. Leave out?
6. `package.json` scripts `test` and `test:all` point to `tests/checkout-coupon.spec.ts` and
   `tests/checkout-coupon-criteria.spec.ts`, which do not exist, while `tests/AGENTS.md` asks for
   `tests/<feature>.spec.ts`. Which file name should the new tests use?

## Engineer's decisions (SHOP-142)

- All 17 scenarios approved, including the 9 derived expected values (₹500 reaches the minimum).
- Test file: `tests/coupons.spec.ts`.
- Spec gaps (rounding, lower-case or spaced codes, a rejected code after a valid one, items added after a
  rejected coupon): test them as the shop behaves today, marked as current behaviour, not from the spec.

Status: approved

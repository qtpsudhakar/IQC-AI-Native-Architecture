// Coupons at checkout: tests from the approved plan in specs/coupons.md (S-01 to S-17).
// Expected values come from docs/features/coupons.md (worked examples, or values derived from the
// acceptance criteria and approved by the engineer in specs/coupons.md).
import { test, expect } from './fixtures';

// AC-1 Percentage discount

test('SAVE10 gives 10% off a ₹1000 order', { tag: '@AC-1' }, async ({ checkout }) => {
  // S-01 (worked example row 1)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('SAVE10');

  await expect(checkout.subtotal).toHaveText('₹1000');
  await expect(checkout.discount).toHaveText('₹100');
  await expect(checkout.total).toHaveText('₹900');
});

test('SAVE10 gives 10% off a two-item order', { tag: '@AC-1' }, async ({ checkout }) => {
  // S-02 (worked example row 3)
  await checkout.addItem('Laptop bag');
  await checkout.addItem('Wireless mouse');
  await checkout.applyCoupon('SAVE10');

  await expect(checkout.subtotal).toHaveText('₹1500');
  await expect(checkout.discount).toHaveText('₹150');
  await expect(checkout.total).toHaveText('₹1350');
});

test('SAVE10 gives 10% off at exactly the ₹500 minimum', { tag: '@AC-1' }, async ({ checkout }) => {
  // S-03 (derived, approved: ₹500 reaches the minimum)
  await checkout.addItem('Wireless mouse');
  await checkout.applyCoupon('SAVE10');

  await expect(checkout.subtotal).toHaveText('₹500');
  await expect(checkout.discount).toHaveText('₹50');
  await expect(checkout.total).toHaveText('₹450');
});

// AC-2 Applied once; Total = subtotal - discount

test('FLAT100 takes ₹100 off', { tag: '@AC-2' }, async ({ checkout }) => {
  // S-04 (worked example row 2)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('FLAT100');

  await expect(checkout.subtotal).toHaveText('₹1000');
  await expect(checkout.discount).toHaveText('₹100');
  await expect(checkout.total).toHaveText('₹900');
});

test('Applying SAVE10 twice counts it once', { tag: '@AC-2' }, async ({ checkout }) => {
  // S-05 (derived, approved)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('SAVE10');
  await checkout.applyCoupon('SAVE10');

  await expect(checkout.subtotal).toHaveText('₹1000');
  await expect(checkout.discount).toHaveText('₹100');
  await expect(checkout.total).toHaveText('₹900');
});

test('FLAT100 takes ₹100 off at exactly the ₹500 minimum', { tag: '@AC-2' }, async ({ checkout }) => {
  // S-06 (derived, approved: ₹500 reaches the minimum)
  await checkout.addItem('Wireless mouse');
  await checkout.applyCoupon('FLAT100');

  await expect(checkout.subtotal).toHaveText('₹500');
  await expect(checkout.discount).toHaveText('₹100');
  await expect(checkout.total).toHaveText('₹400');
});

// AC-3 One coupon at a time

test('FLAT100 replaces SAVE10', { tag: '@AC-3' }, async ({ checkout }) => {
  // S-07 (worked example row 7)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('SAVE10');
  await checkout.applyCoupon('FLAT100');

  await expect(checkout.subtotal).toHaveText('₹1000');
  await expect(checkout.discount).toHaveText('₹100');
  await expect(checkout.total).toHaveText('₹900');
});

test('FLAT100 replaces SAVE10 when the discounts differ', { tag: '@AC-3' }, async ({ checkout }) => {
  // S-08 (derived, approved)
  await checkout.addItem('Laptop bag');
  await checkout.addItem('Wireless mouse');
  await checkout.applyCoupon('SAVE10');
  await checkout.applyCoupon('FLAT100');

  await expect(checkout.subtotal).toHaveText('₹1500');
  await expect(checkout.discount).toHaveText('₹100');
  await expect(checkout.total).toHaveText('₹1400');
});

// AC-4 Below the minimum subtotal

test('SAVE10 is rejected below the ₹500 minimum', { tag: '@AC-4' }, async ({ checkout }) => {
  // S-09 (worked example row 5)
  await checkout.addItem('USB cable');
  await checkout.applyCoupon('SAVE10');

  await expect(checkout.couponMessage).toHaveText('Add items worth ₹500 to use this coupon.');
  await expect(checkout.subtotal).toHaveText('₹200');
  await expect(checkout.discount).toHaveText('₹0');
  await expect(checkout.total).toHaveText('₹200');
});

test('FLAT100 is rejected below the ₹500 minimum', { tag: '@AC-4' }, async ({ checkout }) => {
  // S-10 (derived, approved)
  await checkout.addItem('USB cable');
  await checkout.applyCoupon('FLAT100');

  await expect(checkout.couponMessage).toHaveText('Add items worth ₹500 to use this coupon.');
  await expect(checkout.subtotal).toHaveText('₹200');
  await expect(checkout.discount).toHaveText('₹0');
  await expect(checkout.total).toHaveText('₹200');
});

// AC-5 Expired coupon

test('EXPIRED20 is rejected and the total does not change', { tag: '@AC-5' }, async ({ checkout }) => {
  // S-11 (worked example row 4)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('EXPIRED20');

  await expect(checkout.couponMessage).toHaveText('This coupon has expired.');
  await expect(checkout.subtotal).toHaveText('₹1000');
  await expect(checkout.discount).toHaveText('₹0');
  await expect(checkout.total).toHaveText('₹1000');
});

test('EXPIRED20 is rejected as expired on a small order', { tag: '@AC-5' }, async ({ checkout }) => {
  // S-12 (derived, approved: EXPIRED20 has no minimum, so the expiry message applies)
  await checkout.addItem('USB cable');
  await checkout.applyCoupon('EXPIRED20');

  await expect(checkout.couponMessage).toHaveText('This coupon has expired.');
  await expect(checkout.subtotal).toHaveText('₹200');
  await expect(checkout.discount).toHaveText('₹0');
  await expect(checkout.total).toHaveText('₹200');
});

// AC-6 Unknown code

test('Unknown code HELLO is rejected as not valid', { tag: '@AC-6' }, async ({ checkout }) => {
  // S-13 (worked example row 6)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('HELLO');

  await expect(checkout.couponMessage).toHaveText('This coupon code is not valid.');
  await expect(checkout.subtotal).toHaveText('₹1000');
  await expect(checkout.discount).toHaveText('₹0');
  await expect(checkout.total).toHaveText('₹1000');
});

test('Unknown code is rejected as not valid on a small order', { tag: '@AC-6' }, async ({ checkout }) => {
  // S-14 (derived, approved: the not-valid message, not the minimum message)
  await checkout.addItem('USB cable');
  await checkout.applyCoupon('HELLO');

  await expect(checkout.couponMessage).toHaveText('This coupon code is not valid.');
  await expect(checkout.subtotal).toHaveText('₹200');
  await expect(checkout.discount).toHaveText('₹0');
  await expect(checkout.total).toHaveText('₹200');
});

// AC-7 Recalculate when items are added

test('SAVE10 is recalculated after adding an item', { tag: '@AC-7' }, async ({ checkout }) => {
  // S-15 (worked example row 8)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('SAVE10');
  await checkout.addItem('Wireless mouse');

  await expect(checkout.subtotal).toHaveText('₹1500');
  await expect(checkout.discount).toHaveText('₹150');
  await expect(checkout.total).toHaveText('₹1350');
});

test('SAVE10 is recalculated after adding an item from the ₹500 minimum', { tag: '@AC-7' }, async ({ checkout }) => {
  // S-16 (derived, approved)
  await checkout.addItem('Wireless mouse');
  await checkout.applyCoupon('SAVE10');
  await checkout.addItem('USB cable');

  await expect(checkout.subtotal).toHaveText('₹700');
  await expect(checkout.discount).toHaveText('₹70');
  await expect(checkout.total).toHaveText('₹630');
});

test('FLAT100 stays ₹100 after adding an item', { tag: '@AC-7' }, async ({ checkout }) => {
  // S-17 (derived, approved)
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('FLAT100');
  await checkout.addItem('Wireless mouse');

  await expect(checkout.subtotal).toHaveText('₹1500');
  await expect(checkout.discount).toHaveText('₹100');
  await expect(checkout.total).toHaveText('₹1400');
});

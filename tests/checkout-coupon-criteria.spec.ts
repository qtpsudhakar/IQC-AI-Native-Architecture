import { test, expect } from './fixtures';

// The remaining acceptance criteria from docs/features/coupons.md.
// Run with: npm run test:all

test('a new coupon replaces the old one', { tag: '@AC-3' }, async ({ checkout }) => {
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('SAVE10');
  await checkout.applyCoupon('FLAT100');
  await expect(checkout.couponMessage).toHaveText('Coupon FLAT100 applied.');
  await expect(checkout.total).toHaveText('₹900');
});

test('a coupon below the minimum subtotal is rejected', { tag: '@AC-4' }, async ({ checkout }) => {
  await checkout.addItem('USB cable');
  await checkout.applyCoupon('SAVE10');
  await expect(checkout.couponMessage).toHaveText('Add items worth ₹500 to use this coupon.');
  await expect(checkout.total).toHaveText('₹200');
});

test('an unknown coupon code is rejected', { tag: '@AC-6' }, async ({ checkout }) => {
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('HELLO');
  await expect(checkout.couponMessage).toHaveText('This coupon code is not valid.');
  await expect(checkout.total).toHaveText('₹1000');
});

test('adding an item after a coupon recalculates the discount', { tag: '@AC-7' }, async ({ checkout }) => {
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('SAVE10');
  await checkout.addItem('Wireless mouse');
  await expect(checkout.subtotal).toHaveText('₹1500');
  await expect(checkout.discount).toHaveText('₹150');
  await expect(checkout.total).toHaveText('₹1350');
});

import { test, expect } from './fixtures';

// Expected values come from docs/features/coupons.md.
// Tags name the rule each test covers: npm run coverage prints the matrix.

test('cart shows the subtotal', { tag: '@rule-2' }, async ({ checkout }) => {
  await checkout.addItem('Laptop bag');
  await expect(checkout.subtotal).toHaveText('₹1000');
  await expect(checkout.total).toHaveText('₹1000');
});

test('SAVE10 gives 10% off', { tag: ['@rule-1', '@rule-2'] }, async ({ checkout }) => {
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('SAVE10');
  await expect(checkout.total).toHaveText('₹900');
});

test('FLAT100 takes ₹100 off', { tag: '@rule-2' }, async ({ checkout }) => {
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('FLAT100');
  await expect(checkout.total).toHaveText('₹900');
});

test('expired coupon is rejected and the total does not change', { tag: '@rule-5' }, async ({ checkout }) => {
  await checkout.addItem('Laptop bag');
  await checkout.applyCoupon('EXPIRED20');
  await expect(checkout.couponMessage).toHaveText('This coupon has expired.');
  await expect(checkout.total).toHaveText('₹1000');
});

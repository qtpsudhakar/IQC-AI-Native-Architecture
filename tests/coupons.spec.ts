// Coupons at checkout (SHOP-142). Expected values come from docs/features/coupons.md
// and the engineer's decisions recorded in specs/coupons.md.
import { test, expect } from './fixtures';

test.describe('Coupons at checkout', () => {
  test('SAVE10 gives 10% off a single item', { tag: ['@AC-1', '@AC-2'] }, async ({ checkout }) => {
    // docs/features/coupons.md:42
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');

    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('SAVE10 gives 10% off a two-item cart', { tag: ['@AC-1', '@AC-2'] }, async ({ checkout }) => {
    // docs/features/coupons.md:44
    await checkout.addItem('Laptop bag');
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');

    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹150');
    await expect(checkout.total).toHaveText('₹1350');
  });

  test('SAVE10 applied twice is applied only once', { tag: '@AC-2' }, async ({ checkout }) => {
    // docs/features/coupons.md:30 (AC-2) with the values of line 42
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('SAVE10');

    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('SAVE10 below the minimum subtotal is rejected with the minimum message', { tag: '@AC-4' }, async ({ checkout }) => {
    // docs/features/coupons.md:32-33 (AC-4) and line 46
    await checkout.addItem('USB cable');
    await checkout.applyCoupon('SAVE10');

    await expect(checkout.couponMessage).toHaveText('Add items worth ₹500 to use this coupon.');
    await expect(checkout.subtotal).toHaveText('₹200');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹200');
  });

  test('SAVE10 is accepted at exactly the ₹500 minimum', { tag: ['@AC-1', '@AC-4'] }, async ({ checkout }) => {
    // Engineer's decision Q2 (specs/coupons.md): ₹500 is accepted
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');

    await expect(checkout.subtotal).toHaveText('₹500');
    await expect(checkout.discount).toHaveText('₹50');
    await expect(checkout.total).toHaveText('₹450');
  });

  test('Adding an item after SAVE10 recalculates the discount on the new subtotal', { tag: '@AC-7' }, async ({ checkout }) => {
    // docs/features/coupons.md:49
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.addItem('Wireless mouse');

    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹150');
    await expect(checkout.total).toHaveText('₹1350');
  });

  test('FLAT100 replaces SAVE10 on a single item', { tag: '@AC-3' }, async ({ checkout }) => {
    // docs/features/coupons.md:48
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('FLAT100');

    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('FLAT100 replaces SAVE10 on a two-item cart', { tag: '@AC-3' }, async ({ checkout }) => {
    // Engineer's decision Q4 (specs/coupons.md); AC-3 line 31, FLAT100 line 21
    await checkout.addItem('Laptop bag');
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('FLAT100');

    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹1400');
  });

  test('An expired coupon is rejected and the total does not change', { tag: '@AC-5' }, async ({ checkout }) => {
    // docs/features/coupons.md:34 (AC-5) and line 45
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('EXPIRED20');

    await expect(checkout.couponMessage).toHaveText('This coupon has expired.');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹1000');
  });

  test('An unknown coupon code is rejected as not valid', { tag: '@AC-6' }, async ({ checkout }) => {
    // docs/features/coupons.md:35 (AC-6) and line 47
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('HELLO');

    await expect(checkout.couponMessage).toHaveText('This coupon code is not valid.');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹1000');
  });
});

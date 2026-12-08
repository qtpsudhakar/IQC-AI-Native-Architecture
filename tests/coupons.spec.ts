// SHOP-142: coupons at checkout. Expected values come from docs/features/coupons.md
// (line numbers in comments) and the engineer's decisions in specs/coupons.md.
import { test, expect } from './fixtures';

test.describe('Coupons at checkout', () => {
  test('SAVE10 gives 10% off a ₹1000 laptop bag', { tag: ['@AC-1', '@AC-2'] }, async ({ checkout }) => {
    // coupons.md line 42
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('SAVE10 gives 10% off a two-item cart', { tag: ['@AC-1', '@AC-2'] }, async ({ checkout }) => {
    // coupons.md line 44
    await checkout.addItem('Laptop bag');
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');
    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹150');
    await expect(checkout.total).toHaveText('₹1350');
  });

  test('Applying SAVE10 twice still takes 10% off once', { tag: '@AC-2' }, async ({ checkout }) => {
    // coupons.md lines 30 and 42
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('SAVE10');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('FLAT100 replaces SAVE10', { tag: '@AC-3' }, async ({ checkout }) => {
    // coupons.md line 48
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('FLAT100');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('FLAT100 replaces SAVE10 on a two-item cart', { tag: '@AC-3' }, async ({ checkout }) => {
    // engineer decision 2026-12-08 (specs/coupons.md, scenario 4b)
    await checkout.addItem('Laptop bag');
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('FLAT100');
    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹1400');
  });

  test('SAVE10 is rejected below the ₹500 minimum', { tag: '@AC-4' }, async ({ checkout }) => {
    // coupons.md lines 33 and 46
    await checkout.addItem('USB cable');
    await checkout.applyCoupon('SAVE10');
    await expect(checkout.couponMessage).toHaveText('Add items worth ₹500 to use this coupon.');
    await expect(checkout.subtotal).toHaveText('₹200');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹200');
  });

  test('SAVE10 is accepted at exactly the ₹500 minimum', { tag: ['@AC-4', '@AC-1'] }, async ({ checkout }) => {
    // engineer decision 2026-12-08 (specs/coupons.md, scenario 6)
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');
    await expect(checkout.subtotal).toHaveText('₹500');
    await expect(checkout.discount).toHaveText('₹50');
    await expect(checkout.total).toHaveText('₹450');
  });

  test('An expired coupon is rejected and the total does not change', { tag: '@AC-5' }, async ({ checkout }) => {
    // coupons.md lines 34 and 45
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('EXPIRED20');
    await expect(checkout.couponMessage).toHaveText('This coupon has expired.');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹1000');
  });

  test('An unknown coupon code is rejected', { tag: '@AC-6' }, async ({ checkout }) => {
    // coupons.md lines 35 and 47
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('HELLO');
    await expect(checkout.couponMessage).toHaveText('This coupon code is not valid.');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹1000');
  });

  test('SAVE10 discount is recalculated when an item is added', { tag: '@AC-7' }, async ({ checkout }) => {
    // coupons.md line 49
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.addItem('Wireless mouse');
    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹150');
    await expect(checkout.total).toHaveText('₹1350');
  });
});

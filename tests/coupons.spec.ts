// Coupons at checkout: SHOP-142 and AC-1 to AC-7.
// Every expected value comes from docs/features/coupons.md (line numbers in comments)
// or from an engineer decision recorded in specs/coupons.md.
import { test, expect } from './fixtures';

test.describe('SAVE10 coupon (SHOP-142)', () => {
  test('SAVE10 gives 10% off a Laptop bag', { tag: ['@AC-1', '@AC-2'] }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');

    // coupons.md line 42: Laptop bag + SAVE10 = ₹1000 / ₹100 / ₹900
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('SAVE10 gives 10% off a two-item cart', { tag: ['@AC-1', '@AC-2'] }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');

    // coupons.md line 44: ₹1500 / ₹150 / ₹1350
    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹150');
    await expect(checkout.total).toHaveText('₹1350');
  });

  test('Applying SAVE10 twice takes 10% off only once', { tag: '@AC-2' }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('SAVE10');

    // coupons.md line 30 (applied once) with line 42 values; approved in specs/coupons.md
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('SAVE10 is rejected below the ₹500 minimum', { tag: '@AC-4' }, async ({ checkout }) => {
    await checkout.addItem('USB cable');
    await checkout.applyCoupon('SAVE10');

    // coupons.md lines 20, 32-33, 46
    await expect(checkout.couponMessage).toHaveText('Add items worth ₹500 to use this coupon.');
    await expect(checkout.subtotal).toHaveText('₹200');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹200');
  });

  test('SAVE10 is accepted at exactly the ₹500 minimum', { tag: ['@AC-4', '@AC-1'] }, async ({ checkout }) => {
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');

    // Engineer decision 2026-12-08 (specs/coupons.md, S5): ₹500 / ₹50 / ₹450
    await expect(checkout.subtotal).toHaveText('₹500');
    await expect(checkout.discount).toHaveText('₹50');
    await expect(checkout.total).toHaveText('₹450');
  });

  test('SAVE10 discount is recalculated when an item is added', { tag: '@AC-7' }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.addItem('Wireless mouse');

    // coupons.md line 49: ₹1500 / ₹150 / ₹1350
    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹150');
    await expect(checkout.total).toHaveText('₹1350');
  });
});

test.describe('One coupon at a time', () => {
  test('FLAT100 replaces SAVE10', { tag: '@AC-3' }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('FLAT100');

    // coupons.md line 48: ₹1000 / ₹100 / ₹900
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹900');
  });

  test('FLAT100 replaces SAVE10 on a two-item cart', { tag: '@AC-3' }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.addItem('Wireless mouse');
    await checkout.applyCoupon('SAVE10');
    await checkout.applyCoupon('FLAT100');

    // Engineer decision 2026-12-08 (specs/coupons.md, S6b): ₹1500 / ₹100 / ₹1400
    await expect(checkout.subtotal).toHaveText('₹1500');
    await expect(checkout.discount).toHaveText('₹100');
    await expect(checkout.total).toHaveText('₹1400');
  });
});

test.describe('Rejected coupons', () => {
  test('An expired coupon is rejected and the total does not change', { tag: '@AC-5' }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('EXPIRED20');

    // coupons.md lines 34, 45
    await expect(checkout.couponMessage).toHaveText('This coupon has expired.');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹1000');
  });

  test('An unknown coupon code is rejected', { tag: '@AC-6' }, async ({ checkout }) => {
    await checkout.addItem('Laptop bag');
    await checkout.applyCoupon('HELLO');

    // coupons.md lines 35, 47
    await expect(checkout.couponMessage).toHaveText('This coupon code is not valid.');
    await expect(checkout.subtotal).toHaveText('₹1000');
    await expect(checkout.discount).toHaveText('₹0');
    await expect(checkout.total).toHaveText('₹1000');
  });
});

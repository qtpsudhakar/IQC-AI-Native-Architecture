import { expect, type Locator, type Page } from '@playwright/test';

// Standards for this file: docs/standards/page-objects.md. Check it with: npm run check:pages

export class CheckoutPage {
  // Locators
  readonly heading: Locator;
  readonly cartItems: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly total: Locator;
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponMessage: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'IQC Shop' }).describe('Shop heading');
    this.cartItems = page.getByRole('list', { name: 'Cart items' }).getByRole('listitem').describe('Items in the cart');
    this.subtotal = page.getByTestId('subtotal').describe('Cart subtotal');
    this.discount = page.getByTestId('discount').describe('Cart discount');
    this.total = page.getByTestId('total').describe('Cart total');
    this.couponInput = page.getByRole('textbox', { name: 'Coupon code' }).describe('Coupon code input field');
    this.applyCouponButton = page.getByRole('button', { name: 'Apply coupon' }).describe('Apply coupon button');
    this.couponMessage = page.getByRole('status').describe('Coupon message');
  }

  addItemButton(name: string): Locator {
    return this.page.getByRole('button', { name: `Add ${name}`, exact: true }).describe(`Add ${name} button`);
  }

  // Actions: each one checks that it happened. Totals and messages are asserted in the tests.
  async open(): Promise<void> {
    await this.page.goto('/');
    await expect(this.heading).toBeVisible();
  }

  async addItem(name: string): Promise<void> {
    const itemsBefore = await this.cartItems.count();
    await this.addItemButton(name).click();
    await expect(this.cartItems).toHaveCount(itemsBefore + 1);
  }

  async applyCoupon(code: string): Promise<void> {
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
    await expect(this.couponMessage).not.toBeEmpty();
  }
}

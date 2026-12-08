import { type Page, type Locator } from '@playwright/test';

export class CheckoutPage {
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly total: Locator;
  readonly couponMessage: Locator;

  constructor(private readonly page: Page) {
    this.subtotal = page.getByTestId('subtotal');
    this.discount = page.getByTestId('discount');
    this.total = page.getByTestId('total');
    this.couponMessage = page.getByRole('status');
  }

  async open() {
    await this.page.goto('/');
  }

  async addItem(name: string) {
    await this.page.getByRole('button', { name: `Add ${name}` }).click();
  }

  async applyCoupon(code: string) {
    await this.page.getByLabel('Coupon code').fill(code);
    await this.page.getByRole('button', { name: 'Apply', exact: true }).click();
  }
}

import { test as base, expect } from '@playwright/test';
import { CheckoutPage } from './pages/checkout.page';

export const test = base.extend<{ checkout: CheckoutPage }>({
  checkout: async ({ page }, use) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();
    await use(checkout);
  },
});

export { expect };

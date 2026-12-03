import { test as base, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage.js';
import { ProductDetailPage } from '../src/pages/ProductDetailPage.js';
import { CheckoutPage } from '../src/pages/CheckoutPage.js';
import { LoginPage } from '../src/pages/LoginPage.js';

export interface ToolshopFixtures {
  homePage: HomePage;
  productDetailPage: ProductDetailPage;
  checkoutPage: CheckoutPage;
  loginPage: LoginPage;
}

export const test = base.extend<ToolshopFixtures>({
  page: async ({ page }, use) => {
    await use(page);
    // Teardown: guarantee browser storage (cart_id, auth token) is cleaned up after each test
    await page
      .evaluate(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
      })
      .catch(() => {
        // Ignore if page is already closed or on about:blank
      });
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect };

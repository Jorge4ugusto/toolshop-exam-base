import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class ProductDetailPage extends BasePage {
  readonly pageUrl = '/product';

  constructor(page: Page) {
    super(page);
  }

  get productNameHeading(): Locator {
    return this.page.getByTestId('product-name');
  }

  get unitPrice(): Locator {
    return this.page.getByTestId('unit-price');
  }

  get quantityInput(): Locator {
    return this.page.getByTestId('quantity');
  }

  get addToCartButton(): Locator {
    return this.page.getByTestId('add-to-cart');
  }

  get outOfStockBadge(): Locator {
    return this.page.getByTestId('out-of-stock');
  }

  get toastAlert(): Locator {
    return this.page.getByRole('alert');
  }

  get navCartLink(): Locator {
    return this.page.getByTestId('nav-cart');
  }

  get cartQuantityBadge(): Locator {
    return this.page.getByTestId('cart-quantity');
  }

  async readUnitPriceText(): Promise<string> {
    const rawPrice = await this.unitPrice.innerText();
    return rawPrice.trim();
  }

  async addToCart(): Promise<void> {
    await Promise.all([
      this.page.waitForResponse(
        (response) =>
          response.url().includes('/carts') &&
          response.request().method() === 'POST' &&
          response.status() >= 200 &&
          response.status() < 300,
      ),
      this.addToCartButton.click(),
    ]);
  }

  async goToCart(): Promise<void> {
    await this.navCartLink.click();
  }
}

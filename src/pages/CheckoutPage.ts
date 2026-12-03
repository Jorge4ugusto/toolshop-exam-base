import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.js';
import { type BillingAddressData } from '../data/toolshop.data.js';

export class CheckoutPage extends BasePage {
  readonly pageUrl = '/checkout';

  constructor(page: Page) {
    super(page);
  }

  get productTitle(): Locator {
    return this.page.getByTestId('product-title');
  }

  get productQuantityInput(): Locator {
    return this.page.getByTestId('product-quantity');
  }

  get productUnitPrice(): Locator {
    return this.page.getByTestId('product-price');
  }

  get productLinePrice(): Locator {
    return this.page.getByTestId('line-price');
  }

  get cartTotal(): Locator {
    return this.page.getByTestId('cart-total');
  }

  get proceedStep1Button(): Locator {
    return this.page.getByTestId('proceed-1');
  }

  get proceedStep2Button(): Locator {
    return this.page.getByTestId('proceed-2');
  }

  get countrySelect(): Locator {
    return this.page.getByTestId('country');
  }

  get postalCodeInput(): Locator {
    return this.page.getByTestId('postal_code');
  }

  get houseNumberInput(): Locator {
    return this.page.getByTestId('house_number');
  }

  get streetInput(): Locator {
    return this.page.getByTestId('street');
  }

  get cityInput(): Locator {
    return this.page.getByTestId('city');
  }

  get stateInput(): Locator {
    return this.page.getByTestId('state');
  }

  get proceedStep3Button(): Locator {
    return this.page.getByTestId('proceed-3');
  }

  get paymentMethodSelect(): Locator {
    return this.page.getByTestId('payment-method');
  }

  get finishButton(): Locator {
    return this.page.getByTestId('finish');
  }

  get paymentSuccessMessage(): Locator {
    return this.page.getByTestId('payment-success-message');
  }

  get orderConfirmationBanner(): Locator {
    // locator: #order-confirmation is the unique container ID in Toolshop v5.0 DOM; it has no data-test or ARIA role attribute
    return this.page.locator('#order-confirmation');
  }

  async proceedFromCartStep(): Promise<void> {
    await this.proceedStep1Button.click();
  }

  async proceedFromSignInStep(): Promise<void> {
    await this.proceedStep2Button.click();
  }

  async fillBillingAddress(address: BillingAddressData): Promise<void> {
    const postcodeLookupPromise = this.page
      .waitForResponse(
        (response) =>
          response.url().includes('/postcode-lookup') && response.status() === 200,
        { timeout: 10000 },
      )
      .catch(() => null);

    await this.countrySelect.selectOption(address.countryCode);
    await this.postalCodeInput.fill(address.postalCode);
    await this.houseNumberInput.fill(address.houseNumber);
    await postcodeLookupPromise;

    await this.streetInput.fill(address.street);
    await this.cityInput.fill(address.city);
    await this.stateInput.fill(address.state);
  }

  async proceedFromBillingAddressStep(): Promise<void> {
    await this.proceedStep3Button.click();
  }

  async selectPaymentMethodAndCheck(methodValue: string): Promise<void> {
    await this.paymentMethodSelect.selectOption(methodValue);
    await Promise.all([
      this.page.waitForResponse(
        (response) =>
          response.url().includes('/payment/check') && response.status() === 200,
      ),
      this.finishButton.click(),
    ]);
  }

  async confirmOrder(): Promise<void> {
    await Promise.all([
      this.page.waitForResponse(
        (response) =>
          response.url().includes('/invoices') &&
          response.request().method() === 'POST' &&
          response.status() >= 200 &&
          response.status() < 300,
      ),
      this.finishButton.click(),
    ]);
  }
}

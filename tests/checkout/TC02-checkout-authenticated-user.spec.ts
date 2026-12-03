import { test, expect } from '../fixtures.js';
import { ENV } from '../../src/config/env.js';
import {
  BILLING_ADDRESS_DATA,
  PAYMENT_DATA,
  PRODUCT_DATA,
} from '../../src/data/toolshop.data.js';

// Requirement 2 — Checkout.
// Credentials: read from process.env.CUSTOMER_EMAIL / CUSTOMER_PASSWORD (.env) via ENV config.
//
// AI-ADJUSTMENT:
// 1. In Checkout Step 3 (Billing Address), the AI suggested `getByTestId('country').fill('Austria')`
//    and `getByTestId('postcode').fill('1010')` based on Toolshop v4. Live DOM inspection on Toolshop
//    v5.0 showed that `[data-test="country"]` is a `<select>` dropdown requiring `.selectOption('AT')`,
//    the postcode field is `[data-test="postal_code"]`, a new required `[data-test="house_number"]`
//    input exists, and filling those three fields fires an async `GET /postcode-lookup` request that
//    overwrites `street`, `city`, and `state`. Adjusted `fillBillingAddress()` to synchronize on
//    `/postcode-lookup` before populating `street`, `city`, and `state` so `[data-test="proceed-3"]`
//    becomes enabled without race conditions.
// 2. In Checkout Step 4 (Payment), the AI assumed clicking `[data-test="finish"]` once immediately
//    places the order and renders `[data-test="order-confirmation"]`. In Toolshop v5.0, the first
//    click on `[data-test="finish"]` ("Check payment") validates payment (`POST /payment/check`) and
//    renders `[data-test="payment-success-message"]`, changing the button label to "Confirm"; a second
//    click submits `POST /invoices` and renders `<div id="order-confirmation">` (which has no
//    `data-test` attribute). Adjusted `CheckoutPage` to model both steps and documented the `#order-confirmation` locator.

test.describe('Checkout', () => {
  test('TC02 - authenticated user can complete the checkout', async ({
    page,
    loginPage,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await test.step('Precondition: user is authenticated', async () => {
      await loginPage.navigate();
      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(loginPage.emailInput).toBeVisible();

      await loginPage.login(ENV.customerEmail, ENV.customerPassword);
      await expect(page).toHaveURL(/\/account$/);
      await expect(loginPage.accountPageTitle).toHaveText('My account');
      await expect(loginPage.navUserMenu).toBeVisible();
    });

    await test.step('Select an in-stock product and add it to the cart', async () => {
      await homePage.navigate();
      await expect(page).toHaveURL(/\/$/);
      await expect(
        homePage.productHeadingByName(PRODUCT_DATA.exactProductName),
      ).toBeVisible();

      await homePage.openProductByName(PRODUCT_DATA.exactProductName);
      await expect(page).toHaveURL(/\/product\/[A-Za-z0-9]+/);
      await expect(productDetailPage.productNameHeading).toHaveText(
        PRODUCT_DATA.exactProductName,
      );
      await expect(productDetailPage.addToCartButton).toBeEnabled();

      await productDetailPage.addToCart();
      await expect(productDetailPage.toastAlert).toBeVisible();
      await expect(productDetailPage.cartQuantityBadge).toHaveText(
        PRODUCT_DATA.defaultQuantity,
      );
    });

    await test.step('Open cart and advance through Step 1 (Cart) and Step 2 (Sign In)', async () => {
      await productDetailPage.goToCart();
      await expect(page).toHaveURL(/\/checkout$/);
      await expect(checkoutPage.productTitle).toHaveText(
        new RegExp(`^\\s*${PRODUCT_DATA.exactProductName}\\s*$`),
      );
      await expect(checkoutPage.proceedStep1Button).toBeEnabled();

      await checkoutPage.proceedFromCartStep();
      await expect(checkoutPage.proceedStep2Button).toBeVisible();
      await expect(checkoutPage.proceedStep2Button).toBeEnabled();

      await checkoutPage.proceedFromSignInStep();
      await expect(checkoutPage.countrySelect).toBeVisible();
    });

    await test.step('Complete Step 3 (Billing Address) and advance to Step 4 (Payment)', async () => {
      await checkoutPage.fillBillingAddress(BILLING_ADDRESS_DATA);
      await expect(checkoutPage.proceedStep3Button).toBeEnabled();

      await checkoutPage.proceedFromBillingAddressStep();
      await expect(checkoutPage.paymentMethodSelect).toBeVisible();
    });

    await test.step('Complete Step 4 (Payment) and validate the order confirmation', async () => {
      await checkoutPage.selectPaymentMethodAndCheck(PAYMENT_DATA.methodValue);
      await expect(checkoutPage.paymentSuccessMessage).toBeVisible();
      await expect(checkoutPage.paymentSuccessMessage).toHaveText(
        PAYMENT_DATA.expectedSuccessMessage,
      );
      await expect(checkoutPage.finishButton).toHaveText('Confirm');

      await checkoutPage.confirmOrder();
      await expect(checkoutPage.orderConfirmationBanner).toBeVisible();
      await expect(checkoutPage.orderConfirmationBanner).toHaveText(
        PAYMENT_DATA.invoicePattern,
      );
    });
  });
});

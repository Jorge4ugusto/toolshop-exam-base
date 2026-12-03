import { test, expect } from '../fixtures.js';
import { PRODUCT_DATA } from '../../src/data/toolshop.data.js';

// Requirement 1 — Search and cart.
//
// AI-ADJUSTMENT:
// 1. The AI initially suggested waiting for `GET /products?q=Pliers`, which timed out because
//    Toolshop v5.0 sends an HTTP `QUERY /products/search` request instead. Updated `searchForProduct()`
//    to synchronize on `response.url().includes('/products/search')` + UI `[data-test="search-caption"]`.
// 2. The AI suggested `getByTestId('product-name').filter({ hasText: /^Pliers$/ })`, which failed
//    because Angular renders surrounding whitespace (`" Pliers "`) inside `<h5 data-test="product-name">`,
//    and `.first()` selects "Combination Pliers" (which is Out of stock). Adjusted manually to
//    `getByRole('heading', { name: 'Pliers', exact: true })`, which trims accessible names and
//    deterministically selects the in-stock "Pliers" card.

test.describe('Cart', () => {
  test('TC01 - user can search a product and add it to the cart', async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    let expectedFormattedPrice = '';

    await test.step('Precondition: home page is loaded', async () => {
      await homePage.navigate();
      await expect(page).toHaveURL(/\/$/);
      await expect(homePage.searchInput).toBeVisible();
    });

    await test.step('Search for product in catalog and verify filtered results', async () => {
      await homePage.searchForProduct(PRODUCT_DATA.searchQuery);
      await expect(homePage.searchCaption).toContainText(
        `Searched for: ${PRODUCT_DATA.searchQuery}`,
      );
      await expect(homePage.searchCompletedContainer).toBeVisible();
      await expect(
        homePage.productHeadingByName(PRODUCT_DATA.exactProductName),
      ).toBeVisible();
    });

    await test.step('Open the in-stock product detail page and capture unit price', async () => {
      await homePage.openProductByName(PRODUCT_DATA.exactProductName);
      await expect(page).toHaveURL(/\/product\/[A-Za-z0-9]+/);
      await expect(productDetailPage.productNameHeading).toHaveText(
        PRODUCT_DATA.exactProductName,
      );
      await expect(productDetailPage.quantityInput).toHaveValue(
        PRODUCT_DATA.defaultQuantity,
      );
      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await expect(productDetailPage.unitPrice).toHaveText(/^\d+\.\d{2}$/);

      const unitPriceValue = await productDetailPage.readUnitPriceText();
      expectedFormattedPrice = `$${unitPriceValue}`;
    });

    await test.step('Add product to cart and verify toast notification and cart badge', async () => {
      await productDetailPage.addToCart();
      await expect(productDetailPage.toastAlert).toBeVisible();
      await expect(productDetailPage.toastAlert).toContainText(
        'Product added to shopping cart.',
      );
      await expect(productDetailPage.cartQuantityBadge).toHaveText(
        PRODUCT_DATA.defaultQuantity,
      );
    });

    await test.step('Navigate to cart and validate product title, quantity, and prices', async () => {
      await productDetailPage.goToCart();
      await expect(page).toHaveURL(/\/checkout$/);
      await expect(checkoutPage.productTitle).toHaveText(
        new RegExp(`^\\s*${PRODUCT_DATA.exactProductName}\\s*$`),
      );
      await expect(checkoutPage.productQuantityInput).toHaveValue(
        PRODUCT_DATA.defaultQuantity,
      );
      await expect(checkoutPage.productUnitPrice).toHaveText(
        expectedFormattedPrice,
      );
      await expect(checkoutPage.productLinePrice).toHaveText(
        expectedFormattedPrice,
      );
      await expect(checkoutPage.cartTotal).toHaveText(expectedFormattedPrice);
    });
  });
});

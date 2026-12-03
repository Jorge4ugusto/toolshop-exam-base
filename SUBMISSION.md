# Submission — Web Automation Final Exam

| Field | Value |
|---|---|
| Student | Jorge Rodriguez |
| Date | 2026-12-03 |
| Branch | `exam/rodriguez-jorge` |
| Pull Request | Pending (to be opened during the 09:45–10:00 submission window to `anaelince/toolshop-exam-base`) |
| AI tool(s) used | Cursor (Claude / Gemini coding assistant) |
| Guide prompt used | both (Guide Prompt 1 — Specify & Guide Prompt 2 — Automate) |

> Complete **every** section. Delete the `<...>` placeholder text.
> Anything not in this file or in the repository is not graded.

---

## Exercise 1 — Test analysis and design (45%)

### 1.1 Test case design (20%)

At least 2 TCs: one per requirement. Copy the block for each TC.

#### TC01 — Search for an in-stock product, add it to the cart, and verify cart product, quantity, and price

| Field | Content |
|---|---|
| Requirement | `REQ-1 Search and cart` |
| Objective | Verify that a user can search the catalog by keyword (`Pliers`), open an in-stock matching product from the filtered results, add 1 unit to the shopping cart, and confirm that the cart (`/checkout`) displays the exact product title, selected quantity, unit price, line total, and cart total matching the product detail page. |
| Type | Positive (End-to-End functional validation) |
| Preconditions | 1. Clean browser context with empty cart (`sessionStorage` has no `cart_id` / `cart_quantity`).<br>2. Toolshop web application (`BASE_URL`) and API (`API_URL`) are reachable.<br>3. Catalog contains the in-stock product `Pliers` (`out_of_stock: false`, observed unit price `$12.01` on 2026-12-03). |
| Test data | - **Search query (Reference data):** `Pliers`<br>- **Target product name (Reference data):** `Pliers` (explicitly selected over `Combination Pliers`, which is out of stock)<br>- **Quantity (Transactional input):** `1` (default unit quantity on product detail page)<br>- **Expected unit price (Dynamic oracle):** Read deterministically from `[data-test="unit-price"]` on the Product Detail page before adding to cart (`12.01` → formatted as `$12.01` in cart). |
| Postconditions | Cart contains 1 unit of `Pliers` in the isolated browser context; context and `sessionStorage`/`localStorage` are cleared after test execution so no state leaks to other tests. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Navigate to the Toolshop home page (`/`). | The home page loads with URL matching `/` and the search input (`[data-test="search-query"]`) is visible. |
| 2 | Enter `Pliers` in the search input (`[data-test="search-query"]`) and click the Search button (`[data-test="search-submit"]`). | Search results update: the search caption (`[data-test="search-caption"]`) is visible and contains `Searched for: Pliers`, and the product card heading for `Pliers` is visible inside `[data-test="search_completed"]`. |
| 3 | Click the product card with exact heading `Pliers`. | Browser navigates to `/product/{id}`, the product detail heading (`[data-test="product-name"]`) displays `Pliers`, the unit price (`[data-test="unit-price"]`) displays a valid positive price (`12.01`), the quantity input (`[data-test="quantity"]`) has value `1`, and the Add to cart button (`[data-test="add-to-cart"]`) is visible and enabled. |
| 4 | Click the `Add to cart` button (`[data-test="add-to-cart"]`). | A toast alert (`role="alert"`) appears with text `Product added to shopping cart.` and the navbar cart badge (`[data-test="cart-quantity"]`) is visible with text `1`. |
| 5 | Click the navbar cart link (`[data-test="nav-cart"]`). | Browser navigates to `/checkout` (Step 1 — Cart) and the cart table displays: product title (`[data-test="product-title"]`) equal to `Pliers`, quantity input (`[data-test="product-quantity"]`) with value `1`, unit price (`[data-test="product-price"]`) equal to `$12.01` (matching the captured detail page price), line price (`[data-test="line-price"]`) equal to `$12.01`, and cart total (`[data-test="cart-total"]`) equal to `$12.01`. |

#### TC02 — Complete end-to-end checkout flow as an authenticated user to order confirmation

| Field | Content |
|---|---|
| Requirement | `REQ-2 Checkout` |
| Objective | Verify that an authenticated customer can add an in-stock product to the cart and complete all 4 steps of the checkout wizard (Cart review → Sign-in verification → Billing Address with postcode lookup → Payment verification and confirmation) until receiving a valid order confirmation with an invoice number. |
| Type | Positive (End-to-End critical business flow) |
| Preconditions | 1. Clean browser context (`localStorage` and `sessionStorage` cleared).<br>2. Valid customer credentials configured in environment variables (`CUSTOMER_EMAIL` and `CUSTOMER_PASSWORD` in `.env`, never hardcoded in source code).<br>3. In-stock product `Pliers` is available in the catalog. |
| Test data | - **Credentials (Secret / Environment data):** `process.env.CUSTOMER_EMAIL` / `process.env.CUSTOMER_PASSWORD`<br>- **Product (Reference data):** `Pliers` (quantity `1`)<br>- **Billing Address (Transactional data):** Country `AT` (`Austria`), Postal code `1010`, House number `98`, Street `Test street`, City `Vienna`, State `Vienna`<br>- **Payment method (Reference data):** `cash-on-delivery` (`Cash on Delivery`) |
| Postconditions | Order is submitted and assigned an invoice number matching `INV-\d+`; cart badge (`[data-test="nav-cart"]`) is cleared from the navbar; browser session is isolated and cleaned up after execution. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Navigate to `/auth/login`, fill `CUSTOMER_EMAIL` into `[data-test="email"]` and `CUSTOMER_PASSWORD` into `[data-test="password"]`, and click `[data-test="login-submit"]`. | Browser redirects to `/account`, the page heading (`[data-test="page-title"]`) displays `My account`, and the authenticated user menu (`[data-test="nav-menu"]`) is visible in the navigation bar. |
| 2 | Navigate to `/`, select the in-stock product `Pliers`, and click `Add to cart` (`[data-test="add-to-cart"]`). | Toast notification `Product added to shopping cart.` is visible and the navbar cart quantity badge (`[data-test="cart-quantity"]`) displays `1`. |
| 3 | Click the navbar cart link (`[data-test="nav-cart"]`) to open `/checkout` (Step 1 — Cart). | Browser navigates to `/checkout`, the cart item row displays `Pliers` (`[data-test="product-title"]`), and the Step 1 button (`[data-test="proceed-1"]`) is visible and enabled. |
| 4 | Click `Proceed to checkout` (`[data-test="proceed-1"]`) to advance to Step 2 (Sign In). | Step 2 of the wizard displays the authenticated session confirmation message (`you are already logged in`) and the Step 2 button (`[data-test="proceed-2"]`) is visible and enabled. |
| 5 | Click `Proceed to checkout` (`[data-test="proceed-2"]`) to advance to Step 3 (Billing Address). | Step 3 Billing Address form fields (`[data-test="country"]`, `[data-test="postal_code"]`, `[data-test="house_number"]`, `[data-test="street"]`, `[data-test="city"]`, `[data-test="state"]`) are visible. |
| 6 | Select country `AT` (`Austria`), fill postal code `1010`, house number `98`, street `Test street`, city `Vienna`, and state `Vienna`, then click `Proceed to checkout` (`[data-test="proceed-3"]`). | The Step 3 `Proceed to checkout` button (`[data-test="proceed-3"]`) becomes enabled once all required address fields are populated, and clicking it advances the wizard to Step 4 (Payment) where `[data-test="payment-method"]` is visible. |
| 7 | Select `cash-on-delivery` (`Cash on Delivery`) in `[data-test="payment-method"]` and click `Check payment` (`[data-test="finish"]`). | Payment verification succeeds: `[data-test="payment-success-message"]` is visible with text `Payment was successful`, and the `[data-test="finish"]` button label updates to `Confirm`. |
| 8 | Click `Confirm` (`[data-test="finish"]`) to place the order. | The order confirmation banner (`#order-confirmation`) is visible and displays text matching `Thanks for your order! Your invoice number is INV-\d+.`. |

#### TC03 — Search for an out-of-stock product ("Combination Pliers") and verify it cannot be added to the cart (Edge / Negative Case)

| Field | Content |
|---|---|
| Requirement | `REQ-1 Search and cart` (Negative / Edge boundary on stock availability) |
| Objective | Verify that when a user searches for `Pliers` and opens an out-of-stock product (`Combination Pliers`), the UI displays an `Out of stock` indicator and disables the `Add to cart` button so unavailable inventory cannot be added to the cart. |
| Type | Negative / Edge |
| Preconditions | 1. Clean browser context with empty cart.<br>2. Product `Combination Pliers` exists in catalog with `out_of_stock: true` (observed on 2026-12-03). |
| Test data | - **Search query:** `Pliers`<br>- **Out-of-stock product name:** `Combination Pliers` |
| Postconditions | Cart remains empty (`[data-test="nav-cart"]` is not visible in navbar). |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Navigate to `/` and search for `Pliers` using `[data-test="search-query"]` and `[data-test="search-submit"]`. | Search results display the card for `Combination Pliers` containing the `[data-test="out-of-stock"]` badge (`Out of stock`). |
| 2 | Click the `Combination Pliers` product card. | Product detail page opens (`/product/{id}`), `[data-test="out-of-stock"]` is visible with text `Out of stock`, `[data-test="quantity"]` is disabled, and `[data-test="add-to-cart"]` is disabled (`toBeDisabled()`). |

### 1.2 Initial script audit (25%)

List **each** problem separately. Categories: Selector · Synchronization · Assertion · Coverage · Configuration · Structure/Maintainability.

| ID | Line(s) | Category | Problem found | Why it can make the test fail (risk) | Severity (High/Medium/Low) |
|---|---|---|---|---|---|
| P01 | `6–24` | Structure/Maintainability | Flat procedural script without `test.describe()`, requirement/TC ID (`TC01`), `test.step()` reporting blocks, Page Object Model (POM) abstraction, or centralized test data. | When Toolshop UI locators or flows change, every spec must be updated manually in multiple places, and HTML failure reports lack step-level context to diagnose which business step failed. | Medium |
| P02 | `7` | Configuration | Hardcoded absolute URL `await page.goto('https://practicesoftwaretesting.com/')` instead of a relative path (`'/'`) resolved against `baseURL` in `playwright.config.ts` / `.env`, with no post-navigation assertion confirming the page loaded. | Prevents running the suite against staging/local/preview environments via `.env` without editing test code, and if initial page load fails or redirects, failure surfaces only later as a confusing locator timeout. | Medium |
| P03 | `9` | Selector | Fragile Bootstrap CSS styling class selector `page.locator('input.form-control')` used to locate the search box instead of `getByTestId('search-query')` or `getByPlaceholder('Search')`. | `.form-control` is a generic Bootstrap styling class applied to text inputs across the app; adding any other `.form-control` input on the home page causes a **Playwright strict mode violation** or types into the wrong field. | High |
| P04 | `10` | Selector | Ambiguous generic Bootstrap class selector `page.locator('button.btn-secondary')` used for the Search button instead of `getByTestId('search-submit')` or `getByRole('button', { name: 'Search' })`. | **Immediate test failure (Strict Mode Violation):** `button.btn-secondary` matches 2 elements in the DOM (`[data-test="filters"]` mobile Filters toggle button and `[data-test="search-submit"]` Search button), crashing the test at line 10. | High |
| P05 | `12, 16, 20` | Synchronization | Three hardcoded fixed sleeps (`waitForTimeout(3000)`, `waitForTimeout(2000)`, `waitForTimeout(2000)` — 7 seconds total) instead of condition-based UI or network synchronization (`expect(locator).toBeVisible()`, `waitForResponse`). | Under slow network or parallel CI load where the search API (`QUERY /products/search`) or cart API (`POST /carts/{id}`) takes >2–3s, the next action runs against stale DOM and fails flakily; under fast networks, it wastes 7s per test run. | High |
| P06 | `14` | Selector | Positional, non-deterministic selector `page.locator('.card').first().click()` that clicks the first card without asserting search results updated (`[data-test="search-caption"]`) or selecting a specific in-stock product by name. | **Critical data/stock failure:** Searching `'Pliers'` returns `Combination Pliers` as `.card.first()`, which is **Out of stock** (`[data-test="out-of-stock"]`). Opening it renders `#btn-add-to-cart` as `disabled`, so line 18 (`#btn-add-to-cart.click()`) hangs until the 30s test timeout expires. | High |
| P07 | `18, 22` | Selector & Configuration | Raw CSS ID selectors `locator('#btn-add-to-cart')` and `locator('#lblCartCount')` used instead of Toolshop's official `data-test` contract (`getByTestId('add-to-cart')`, `getByTestId('cart-quantity')`), and `testIdAttribute: 'data-test'` is not configured in `playwright.config.ts`. | Internal DOM IDs like `#lblCartCount` are implementation details that can be refactored by frontend developers, whereas `data-test` attributes represent the explicit testing contract exposed by Toolshop. | Medium |
| P08 | `22–23` | Assertion | One-shot, non-retrying value assertion `const cartCount = await page.locator('#lblCartCount').textContent(); expect(cartCount).toBe('1');` instead of a web-first auto-retrying assertion (`await expect(locator).toHaveText('1')`). | `textContent()` evaluates once immediately without waiting for the badge text to update; if the `POST /carts/{id}` response takes longer than the preceding sleep or the element is not yet attached, `expect(cartCount).toBe('1')` fails immediately without retrying. | High |
| P09 | `22–23` | Coverage | Incomplete functional coverage of `REQ-1`: the script only checks the navbar badge counter (`'1'`) and never opens `/checkout` (the cart view) to validate the **product name**, **quantity**, and **price/total** in the cart. | Produces false positives: the test would pass even if the wrong product was added, if the cart table failed to render, or if the unit/line price calculation in the cart was wrong. | High |

**Result of running the initial script** (`npm run test:legacy`):

```text
> toolshop-exam-base@1.0.0 test:legacy
> playwright test tests/legacy

Running 1 test using 1 worker

  x  1 [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart (14.2s)

  1) [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart ─────────

    Error: locator.click: Error: strict mode violation: locator('button.btn-secondary') resolved to 2 elements:
        1) <button type="button" data-test="filters" aria-expanded="false" data-bs-toggle="collapse" data-bs-target="#filters" _ngcontent-ng-c2621549667="" aria-controls="collapseExample" class="btn btn-secondary d-block d-md-none btn-block mb-3">…</button> aka locator('button').filter({ hasText: 'Filters' })
        2) <button type="submit" data-test="search-submit" class="btn btn-secondary" _ngcontent-ng-c2621549667="">Search </button> aka locator('[data-test="search-submit"]')

    Call log:
      - waiting for locator('button.btn-secondary')

       8 |
       9 |   await page.locator('input.form-control').fill('Pliers');
    > 10 |   await page.locator('button.btn-secondary').click();
         |                                              ^
      11 |
      12 |   await page.waitForTimeout(3000);
      13 |
        at C:\Users\jorge.rodriguez\orca\workspaces\toolshop-exam\tests\legacy\initial-script.spec.ts:10:46

  1 failed
    [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart ──────────
```

---

## Exercise 2 — Strategy and implementation (55%)

### 2.1 Solution proposal (20%)

One row per problem in table 1.2 (same ID).

| ID | Recommended technical solution | Playwright API / technique | Where it is applied (file:line) |
|---|---|---|---|
| P01 | Introduce a layered Page Object Model (`BasePage`, `HomePage`, `ProductDetailPage`, `LoginPage`, `CheckoutPage`), custom Playwright fixtures (`tests/fixtures.ts`), centralized typed data (`src/data/toolshop.data.ts`), and structure every spec with `test.describe()` and atomic `test.step()` blocks. | `base.extend<ToolshopFixtures>()`, `test.describe()`, `test.step()`, POM getter/action separation | `src/pages/BasePage.ts:3`, `tests/fixtures.ts:14`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:16`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:28` |
| P02 | Replace the hardcoded absolute URL with relative navigation (`pageUrl = '/'`, `pageUrl = '/auth/login'`) resolved via `baseURL` in `playwright.config.ts` / `.env`, and assert page load after every navigation. | `use: { baseURL }`, `page.goto(this.pageUrl)`, `await expect(page).toHaveURL(...)`, `await expect(locator).toBeVisible()` | `playwright.config.ts:21`, `src/pages/BasePage.ts:10`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:25`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:36` |
| P03 | Replace fragile `locator('input.form-control')` with the official `data-test` contract locator for the search input. | `page.getByTestId('search-query')` | `src/pages/HomePage.ts:11`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:28` |
| P04 | Replace ambiguous `locator('button.btn-secondary')` (which caused the strict mode violation against `[data-test="filters"]`) with the unique `data-test` locator for the Search submit button. | `page.getByTestId('search-submit')` | `src/pages/HomePage.ts:15`, `src/pages/HomePage.ts:38` |
| P05 | Remove all `page.waitForTimeout()` calls and synchronize deterministically on API responses (`QUERY /products/search`, `POST /carts`, `POST /users/login`, `GET /postcode-lookup`, `POST /payment/check`, `POST /invoices`) combined with web-first UI state assertions. | `Promise.all([page.waitForResponse(...), locator.click()])`, `await expect(locator).toBeVisible()`, `await expect(locator).toBeEnabled()` | `src/pages/HomePage.ts:33`, `src/pages/ProductDetailPage.ts:49`, `src/pages/CheckoutPage.ts:95`, `src/pages/CheckoutPage.ts:118`, `src/pages/CheckoutPage.ts:128` |
| P06 | Replace positional `locator('.card').first()` (which clicked out-of-stock `"Combination Pliers"`) with an exact accessible heading locator selecting the in-stock `"Pliers"` product after asserting `[data-test="search-caption"]` and `[data-test="search_completed"]`. | `page.getByRole('heading', { name: exactName, exact: true })`, `await expect(productDetailPage.addToCartButton).toBeEnabled()` | `src/pages/HomePage.ts:27`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:31`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:51` |
| P07 | Configure `testIdAttribute: 'data-test'` in `playwright.config.ts` and replace `#btn-add-to-cart` and `#lblCartCount` with `getByTestId('add-to-cart')` and `getByTestId('cart-quantity')`. | `use: { testIdAttribute: 'data-test' }`, `page.getByTestId('add-to-cart')`, `page.getByTestId('cart-quantity')` | `playwright.config.ts:22`, `src/pages/ProductDetailPage.ts:23`, `src/pages/ProductDetailPage.ts:39` |
| P08 | Replace the non-retrying `expect(await locator.textContent()).toBe('1')` with web-first, auto-retrying Playwright assertions on both the toast alert and the navbar cart badge. | `await expect(productDetailPage.toastAlert).toBeVisible()`, `await expect(productDetailPage.cartQuantityBadge).toHaveText('1')` | `tests/cart/TC01-search-and-add-to-cart.spec.ts:58`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:61` |
| P09 | Navigate to `/checkout` via `getByTestId('nav-cart')` in `TC01` and assert the cart's product title (`product-title`), quantity (`product-quantity`), unit price (`product-price`), line price (`line-price`), and cart total (`cart-total`) against the unit price dynamically captured from the Product Detail page (`unit-price`). | `toHaveText()`, `toHaveValue()`, dynamic oracle capture via `productDetailPage.readUnitPriceText()` | `tests/cart/TC01-search-and-add-to-cart.spec.ts:54`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:69` |

**Design decisions** (folder structure, Page Objects, fixtures, data and credential handling):

- **Layered Folder Architecture (`src/config/`, `src/data/`, `src/pages/`, `tests/`):** Separated environment configuration (`src/config/env.ts`), static/transactional test data (`src/data/toolshop.data.ts`), Page Objects (`src/pages/`), dependency-injection fixtures (`tests/fixtures.ts`), and test specifications (`tests/cart/`, `tests/checkout/`).
- **Strict Page Object Model (`BasePage` + Domain Page Objects without assertions):** Each Page Object (`HomePage`, `ProductDetailPage`, `LoginPage`, `CheckoutPage`) extends `BasePage`, exposes UI elements strictly as `Locator` getters (`get searchInput(): Locator`), and encapsulates multi-action interactions with network synchronization (`searchForProduct`, `addToCart`, `fillBillingAddress`, `selectPaymentMethodAndCheck`, `confirmOrder`). Zero `expect()` calls exist inside Page Objects so test assertions remain explicit inside `test.step()` blocks in the specs.
- **Custom Fixtures with Guaranteed Storage Teardown (`tests/fixtures.ts`):** Extended Playwright's `base` test to inject `homePage`, `productDetailPage`, `checkoutPage`, and `loginPage`, and wrapped `page` with an automatic post-test teardown that clears `window.localStorage` and `window.sessionStorage` (`cart_id`, `cart_quantity`, JWT token) so tests remain hermetic and independent.
- **Fail-Fast Environment & Credential Management (`src/config/env.ts`):** Credentials (`CUSTOMER_EMAIL`, `CUSTOMER_PASSWORD`) and URLs (`BASE_URL`, `API_URL`) are loaded from `.env` / `process.env` through typed getters that throw a descriptive error if a required secret is missing, ensuring zero credentials are hardcoded in source files.
- **Dynamic Price Oracle (`TC01`):** Instead of hardcoding `$12.01` in the spec (which would break if catalog pricing changes in the backend database), `TC01` asserts that `[data-test="unit-price"]` on the Product Detail page matches `/^\d+\.\d{2}$/`, reads its value (`12.01`), formats `$12.01`, and verifies that `[data-test="product-price"]`, `[data-test="line-price"]`, and `[data-test="cart-total"]` in `/checkout` all match that exact price.

### 2.2 Functional implementation (35%)

| TC | Spec file | Status |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | `passes` |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | `passes` |

**Implementation checklist** (mark with `x`):

- [x] No `waitForTimeout` in my code
- [x] `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` locators (CSS only when justified with a comment)
- [x] Web-first assertions (`await expect(locator)...`) — no `expect(await ...textContent())`
- [x] TC01 validates **product, quantity and price** in the cart
- [x] TC02 reaches the **order confirmation** and validates it
- [x] After every navigation I assert that the page loaded
- [x] Credentials read from `.env` / `process.env`, not written in code
- [x] Tests are independent (each one can run on its own)
- [x] `npm run typecheck` with no errors

**Execution evidence** (`npx playwright test tests/cart tests/checkout`):

```text
> toolshop-exam-base@1.0.0 typecheck
> tsc --noEmit

◇ injected env (4) from .env

Running 2 tests using 2 workers

◇ injected env (0) from .env
◇ injected env (0) from .env
  ok 2 [chromium] › tests\cart\TC01-search-and-add-to-cart.spec.ts:17:3 › Cart › TC01 - user can search a product and add it to the cart (6.4s)
  ok 1 [chromium] › tests\checkout\TC02-checkout-authenticated-user.spec.ts:29:3 › Checkout › TC02 - authenticated user can complete the checkout (11.0s)

  2 passed (12.0s)
```

HTML report: screenshot in `evidence/report.png` — [x] included

### AI usage — manual adjustments

In addition to the `// AI-ADJUSTMENT:` comment in each spec, summarize here:

| # | What the AI suggested | What was wrong / why it did not work | What you adjusted manually |
|---|---|---|---|
| 1 | Synchronizing catalog search with `page.waitForResponse(r => r.url().includes('/products') && r.url().includes('q=Pliers'))` and filtering cards with `getByTestId('product-name').filter({ hasText: /^Pliers$/ })`. | Toolshop v5.0 sends an HTTP `QUERY /products/search` request rather than `GET /products?q=...`, causing `waitForResponse` to time out. Additionally, Angular renders surrounding whitespace inside `<h5 data-test="product-name"> Pliers </h5>`, so `/^Pliers$/` failed to match, while `.first()` matched `"Combination Pliers"` which is **Out of stock**. | Updated `HomePage.searchForProduct()` to wait for `response.url().includes('/products/search')` with status `200`, and used `page.getByRole('heading', { name: 'Pliers', exact: true })` (which trims accessible names) to deterministically open the in-stock `"Pliers"` product. |
| 2 | Filling Checkout Step 3 (Billing Address) using `getByTestId('country').fill('Austria')` and `getByTestId('postcode').fill('1010')` based on older Toolshop v4 examples. | In Toolshop v5.0, `[data-test="country"]` is a `<select>` dropdown (`fill()` throws an error on `<select>`), the postcode test ID is `postal_code`, a new required `[data-test="house_number"]` field exists, and filling `country` + `postal_code` + `house_number` triggers an async `GET /postcode-lookup` call that overwrites `street`, `city`, and `state`. | Updated `CheckoutPage.fillBillingAddress()` to use `countrySelect.selectOption('AT')`, fill `postal_code` and `house_number`, await the `/postcode-lookup` response, and then populate `street`, `city`, and `state` so `[data-test="proceed-3"]` becomes enabled reliably. |
| 3 | Clicking `[data-test="finish"]` once on Step 4 (Payment) and asserting `getByTestId('order-confirmation')`. | In Toolshop v5.0, Step 4 requires two clicks on `[data-test="finish"]`: the first click (`"Check payment"`) calls `POST /payment/check` and displays `[data-test="payment-success-message"]` (`"Payment was successful"`), changing the button text to `"Confirm"`. The second click calls `POST /invoices` and renders `<div id="order-confirmation">` (which has no `data-test` attribute). | Split Step 4 into `selectPaymentMethodAndCheck()` (waiting for `/payment/check` and asserting `payment-success-message`) followed by `confirmOrder()` (waiting for `POST /invoices` and asserting `#order-confirmation` with a `// locator:` justification comment). |

---

## Theory section (complementary)

Answer in your own words, 2 to 5 lines per question. Where it applies, use an example from the
initial script or from your implementation.

**T1. Auto-waiting.** Which checks (*actionability checks*) does Playwright run before executing
a `click()`? Why does that make `waitForTimeout()` unnecessary?

> Answer: Before executing `click()`, Playwright automatically waits for the target element to be **attached** to the DOM, **visible**, **stable** (not animating or moving), **receive events** (not obscured by another element or overlay), and **enabled** (not `disabled`). Because Playwright continuously polls these conditions until the action timeout, fixed sleeps like `await page.waitForTimeout(2000)` in `initial-script.spec.ts` (lines 12, 16, 20) are unnecessary and only slow down tests or fail when network latency exceeds the arbitrary sleep window.

**T2. Web-first assertions.** What is the difference between
`expect(await locator.textContent()).toBe('1')` and `await expect(locator).toHaveText('1')`?
Which one reduces flakiness, and why?

> Answer: `expect(await locator.textContent()).toBe('1')` (used in `initial-script.spec.ts:22–23`) resolves `textContent()` **once** at a single instant and immediately fails if the asynchronous `POST /carts/{id}` response has not yet updated `#lblCartCount`. In contrast, `await expect(productDetailPage.cartQuantityBadge).toHaveText('1')` is a **web-first auto-retrying assertion** that repeatedly queries the DOM until the badge text becomes `'1'` or the assertion timeout expires, eliminating race-condition flakiness.

**T3. Locators.** Rank from most to least recommended and justify:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
When is it acceptable to use CSS or XPath?

> Answer: **1. `getByTestId('add-to-cart')` / `getByRole('button', { name: 'Add to cart' })`** (top tier: explicit testing contract `data-test` in Toolshop and user-facing ARIA role/accessible name resilient to DOM refactoring); **3. `locator('.card').first()`** (fragile styling class + positional `.first()`, which in `initial-script.spec.ts:14` selected out-of-stock `"Combination Pliers"`); **4. `locator('//div[3]/button')`** (worst: brittle structural XPath that breaks on any layout wrapper change). CSS or XPath is only acceptable as a documented fallback when an element has no `data-test`, role, label, or unique text—such as `locator('#order-confirmation')` in `CheckoutPage.ts:81`, accompanied by a `// locator:` justification comment.

**T4. Strict mode.** What is a *strict mode violation* in Playwright? Explain why it happens when
running the initial script and how you fixed it.

> Answer: In Playwright, *strict mode* throws an error whenever a locator used for an action or single-element assertion resolves to **more than one DOM element**, preventing tests from silently acting on the wrong node. In `initial-script.spec.ts:10`, `page.locator('button.btn-secondary').click()` fails with a strict mode violation because two buttons share `.btn-secondary`: the responsive Filters toggle (`[data-test="filters"]`) and the Search submit button (`[data-test="search-submit"]`). We fixed it in `HomePage.ts:15` by targeting `this.page.getByTestId('search-submit')`, which uniquely matches the Search button.

**T5. Network vs. UI synchronization.** When would you use `page.waitForResponse()` and when a
UI assertion (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Give an example in Toolshop.

> Answer: UI assertions (`toBeVisible()`, `toHaveURL()`, `toBeEnabled()`) are the primary mechanism to verify observable state changes, whereas `page.waitForResponse()` is essential when a background API call mutates form or application state asynchronously without an obvious loading spinner. For example, in Toolshop v5.0 Checkout Step 3 (`CheckoutPage.ts:95`), filling `country`, `postal_code`, and `house_number` triggers an async `GET /postcode-lookup` request that overwrites `street`, `city`, and `state`; awaiting `waitForResponse` on `/postcode-lookup` before filling those fields prevents a race condition, after which we assert UI readiness with `await expect(checkoutPage.proceedStep3Button).toBeEnabled()`.

**T6. Page Object Model.** What should a Page Object contain and what should it not contain (for
example, assertions)? What concrete benefit does it give if the cart UI changes?

> Answer: A Page Object should contain the page's relative route (`pageUrl`), `Locator` getters (`get productUnitPrice(): Locator`), and reusable async interaction methods (`addToCart()`, `fillBillingAddress()`), but it **must not contain test assertions (`expect()`)** or hardcoded test data so that test specifications remain the single source of truth for what is verified. If the Toolshop cart UI changes (for example, renaming `data-test="product-price"` or restructuring the `/checkout` table), we only update the getter in `src/pages/CheckoutPage.ts` once instead of hunting through `TC01`, `TC02`, and future specs.

**T7. Fixtures.** What advantage do Playwright *fixtures* have over `beforeEach`/`afterEach`?
Describe a fixture with *setup* and *teardown* that would be useful for these tests (for example,
for the cart).

> Answer: Unlike `beforeEach`/`afterEach`, Playwright fixtures (`base.extend()`) are **on-demand** (only initialized when a test requests them in its arguments), **composable** (fixtures can depend on other fixtures), **strongly typed**, and encapsulate **setup and teardown** in the same function around `await use(...)`. In `tests/fixtures.ts:14–26`, our fixture provides `homePage`, `productDetailPage`, `checkoutPage`, and `loginPage` on demand during setup, and after `await use(page)` it executes teardown to clear `window.localStorage` and `window.sessionStorage` (`cart_id`, `cart_quantity`, and JWT tokens) even if the test fails.

**T8. Independence and test data.** Everyone uses the same `customer@…` account and tests run in
parallel (`fullyParallel: true`). What risk does this create for the cart and the checkout? Why
should the expected price and the credentials not be *hardcoded* in the test, and where would you
get the expected price from deterministically?

> Answer: Sharing `customer@practicesoftwaretesting.com` across parallel workers and concurrent exam runs creates **state collision and account lockout risks**: failed login attempts from another test can trigger HTTP `423 Account locked`, and saved server-side profile/invoice state can mutate concurrently. Credentials must come from `.env` (`process.env.CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD`) to avoid leaking secrets in git and to allow per-worker/per-environment accounts. Expected prices should not be hardcoded in the test because catalog prices can change in the database; in `TC01` (`TC01-search-and-add-to-cart.spec.ts:54`), we read the unit price deterministically from `[data-test="unit-price"]` on the Product Detail page (or from the `GET /products/{id}` API response) and verify the cart matches it.

**T9. API for setup.** How would you use the Toolshop API (Swagger) to make TC02 faster and more
stable? Which part of the flow must still be validated through the UI?

> Answer: Using the Toolshop REST API (`https://api.practicesoftwaretesting.com`), `TC02` setup can authenticate via `POST /users/login` (injecting the bearer JWT into `localStorage`) and create/populate the cart via `POST /carts` and `POST /carts/{id}` (injecting `cart_id` into `sessionStorage`), bypassing the UI login and catalog navigation steps that are already covered by dedicated login and `TC01` cart tests. However, because `TC02`'s business objective is `REQ-2 Checkout`, navigating `/checkout` and completing the 4-step checkout wizard (Cart review → Sign-in check → Billing Address → Payment & Order Confirmation `#order-confirmation`) **must still be executed and asserted through the UI**.

**T10. Responsible AI usage.** Name two risks of accepting AI-generated automation code without
review, and how you detected or mitigated them in this exam.

> Answer: Two major risks are **(1) outdated DOM/API hallucinations** (generating locators or network waits from older versions of an app) and **(2) masking race conditions with weak selectors or missing synchronization**. In this exam, the AI initially suggested `getByTestId('country').fill('Austria')` and waiting for `GET /products?q=Pliers` based on Toolshop v4; we detected this by inspecting the live Toolshop v5.0 DOM and network traffic, discovering that `[data-test="country"]` is now a `<select>` dropdown, search uses `QUERY /products/search`, Step 3 triggers an async `GET /postcode-lookup`, and `.card.first()` selects an out-of-stock item (`"Combination Pliers"`).

---

## Final comments (optional)

- Both `TC01` (`tests/cart/TC01-search-and-add-to-cart.spec.ts`) and `TC02` (`tests/checkout/TC02-checkout-authenticated-user.spec.ts`) were verified running in parallel (`2 workers`) against live Toolshop v5.0 (`https://practicesoftwaretesting.com`) with zero `waitForTimeout()` calls and zero TypeScript errors (`npm run typecheck`).
- With additional time in a full production suite, I would add API-driven user registration (`POST /users/register`) in a worker-scoped fixture so each parallel worker uses its own isolated customer account rather than sharing `customer@practicesoftwaretesting.com`.

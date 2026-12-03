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
| P01 | `<how you solve it>` | `<e.g. getByPlaceholder, expect().toBeVisible(), waitForResponse>` | `<tests/cart/TC01-...spec.ts:NN>` |
| P02 | | | |
| P03 | | | |
| P04 | | | |
| P05 | | | |
| P06 | | | |
| P07 | | | |
| P08 | | | |

**Design decisions** (folder structure, Page Objects, fixtures, data and credential handling):

- `<decision and justification>`
- `<decision and justification>`

### 2.2 Functional implementation (35%)

| TC | Spec file | Status |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | `<passes / fails>` |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | `<passes / fails>` |

**Implementation checklist** (mark with `x`):

- [ ] No `waitForTimeout` in my code
- [ ] `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` locators (CSS only when justified with a comment)
- [ ] Web-first assertions (`await expect(locator)...`) — no `expect(await ...textContent())`
- [ ] TC01 validates **product, quantity and price** in the cart
- [ ] TC02 reaches the **order confirmation** and validates it
- [ ] After every navigation I assert that the page loaded
- [ ] Credentials read from `.env` / `process.env`, not written in code
- [ ] Tests are independent (each one can run on its own)
- [ ] `npm run typecheck` with no errors

**Execution evidence** (`npx playwright test tests/cart tests/checkout`):

```text
<paste the full command output here — it must show the tests passing>
```

HTML report: screenshot in `evidence/report.png` — [ ] included

### AI usage — manual adjustments

In addition to the `// AI-ADJUSTMENT:` comment in each spec, summarize here:

| # | What the AI suggested | What was wrong / why it did not work | What you adjusted manually |
|---|---|---|---|
| 1 | `<...>` | `<...>` | `<...>` |
| 2 | | | |

<!-- If you did not use AI, write: "No AI was used." -->

---

## Theory section (complementary)

Answer in your own words, 2 to 5 lines per question. Where it applies, use an example from the
initial script or from your implementation.

**T1. Auto-waiting.** Which checks (*actionability checks*) does Playwright run before executing
a `click()`? Why does that make `waitForTimeout()` unnecessary?

> Answer:

**T2. Web-first assertions.** What is the difference between
`expect(await locator.textContent()).toBe('1')` and `await expect(locator).toHaveText('1')`?
Which one reduces flakiness, and why?

> Answer:

**T3. Locators.** Rank from most to least recommended and justify:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
When is it acceptable to use CSS or XPath?

> Answer:

**T4. Strict mode.** What is a *strict mode violation* in Playwright? Explain why it happens when
running the initial script and how you fixed it.

> Answer:

**T5. Network vs. UI synchronization.** When would you use `page.waitForResponse()` and when a
UI assertion (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Give an example in Toolshop.

> Answer:

**T6. Page Object Model.** What should a Page Object contain and what should it not contain (for
example, assertions)? What concrete benefit does it give if the cart UI changes?

> Answer:

**T7. Fixtures.** What advantage do Playwright *fixtures* have over `beforeEach`/`afterEach`?
Describe a fixture with *setup* and *teardown* that would be useful for these tests (for example,
for the cart).

> Answer:

**T8. Independence and test data.** Everyone uses the same `customer@…` account and tests run in
parallel (`fullyParallel: true`). What risk does this create for the cart and the checkout? Why
should the expected price and the credentials not be *hardcoded* in the test, and where would you
get the expected price from deterministically?

> Answer:

**T9. API for setup.** How would you use the Toolshop API (Swagger) to make TC02 faster and more
stable? Which part of the flow must still be validated through the UI?

> Answer:

**T10. Responsible AI usage.** Name two risks of accepting AI-generated automation code without
review, and how you detected or mitigated them in this exam.

> Answer:

---

## Final comments (optional)

`<known limitations, improvements you would make with more time, difficulties you faced>`

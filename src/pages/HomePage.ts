import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class HomePage extends BasePage {
  readonly pageUrl = '/';

  constructor(page: Page) {
    super(page);
  }

  get searchInput(): Locator {
    return this.page.getByTestId('search-query');
  }

  get searchSubmitButton(): Locator {
    return this.page.getByTestId('search-submit');
  }

  get searchCaption(): Locator {
    return this.page.getByTestId('search-caption');
  }

  get searchCompletedContainer(): Locator {
    return this.page.getByTestId('search_completed');
  }

  productHeadingByName(exactName: string): Locator {
    return this.page.getByRole('heading', { name: exactName, exact: true });
  }

  async searchForProduct(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await Promise.all([
      this.page.waitForResponse(
        (response) =>
          response.url().includes('/products/search') && response.status() === 200,
      ),
      this.searchSubmitButton.click(),
    ]);
  }

  async openProductByName(exactName: string): Promise<void> {
    await this.productHeadingByName(exactName).click();
  }
}

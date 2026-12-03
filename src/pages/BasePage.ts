import { type Page } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;
  abstract readonly pageUrl: string;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(): Promise<void> {
    await this.page.goto(this.pageUrl);
  }
}

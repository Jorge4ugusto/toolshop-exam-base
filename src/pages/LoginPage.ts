import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class LoginPage extends BasePage {
  readonly pageUrl = '/auth/login';

  constructor(page: Page) {
    super(page);
  }

  get emailInput(): Locator {
    return this.page.getByTestId('email');
  }

  get passwordInput(): Locator {
    return this.page.getByTestId('password');
  }

  get loginSubmitButton(): Locator {
    return this.page.getByTestId('login-submit');
  }

  get accountPageTitle(): Locator {
    return this.page.getByTestId('page-title');
  }

  get navUserMenu(): Locator {
    return this.page.getByTestId('nav-menu');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await Promise.all([
      this.page.waitForResponse(
        (response) =>
          response.url().includes('/users/login') && response.status() === 200,
      ),
      this.loginSubmitButton.click(),
    ]);
  }
}

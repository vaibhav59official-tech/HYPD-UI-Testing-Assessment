import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { config } from '../../config/config';

export class LoginPage extends BasePage {
  readonly usernameInput = config.selectors.usernameInput;
  readonly passwordInput = config.selectors.passwordInput;
  readonly loginButton = config.selectors.loginButton;
  readonly errorMessage = config.selectors.errorMessage;

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/');
  }

  async login(username: string, password: string) {
    await this.fill(this.usernameInput, username);
    await this.fill(this.passwordInput, password);
    await this.click(this.loginButton);
  }

  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }

  async isErrorMessageVisible(): Promise<boolean> {
    return await this.isVisible(this.errorMessage);
  }

  async isLoginPageDisplayed(): Promise<boolean> {
    return await this.isVisible(this.usernameInput);
  }
}
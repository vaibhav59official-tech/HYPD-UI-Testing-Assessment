import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { config } from '../../config/config';
import { parseCurrency } from '../helpers/formatters';

export class CheckoutPage extends BasePage {
  readonly firstNameInput = config.selectors.firstNameInput;
  readonly lastNameInput = config.selectors.lastNameInput;
  readonly zipCodeInput = config.selectors.zipCodeInput;
  readonly continueButton = config.selectors.continueButton;
  readonly finishButton = config.selectors.finishButton;
  readonly confirmationMessage = config.selectors.confirmationMessage;
  readonly errorMessage = '[data-test="error"]';

  constructor(page: Page) {
    super(page);
  }

  async fillCheckoutInfo(firstName: string, lastName: string, zipCode: string) {
    await this.fill(this.firstNameInput, firstName);
    await this.fill(this.lastNameInput, lastName);
    await this.fill(this.zipCodeInput, zipCode);
  }

  async clickContinue() {
    await this.click(this.continueButton);
  }

  async clickFinish() {
    await this.click(this.finishButton);
  }

  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }

  async isErrorMessageVisible(): Promise<boolean> {
    return await this.isVisible(this.errorMessage);
  }

  async getCheckoutSummary(): Promise<{
    subtotal: string;
    tax: string;
    total: string;
    items: string[];
  }> {
    const subtotal = await this.getText('.summary_subtotal_label');
    const tax = await this.getText('.summary_tax_label');
    const total = await this.getText('.summary_total_label');
    
    const itemElements = await this.page.locator('.cart_item_label').all();
    const items: string[] = [];
    for (const element of itemElements) {
      const text = await element.textContent();
      if (text) items.push(text);
    }

    return { subtotal, tax, total, items };
  }

  async getCheckoutSummaryValues(): Promise<{
    subtotal: number;
    tax: number;
    total: number;
    items: string[];
  }> {
    const summary = await this.getCheckoutSummary();
    return {
      subtotal: parseCurrency(summary.subtotal),
      tax: parseCurrency(summary.tax),
      total: parseCurrency(summary.total),
      items: summary.items,
    };
  }

  async getConfirmationMessage(): Promise<string> {
    return await this.getText(this.confirmationMessage);
  }

  async isCheckoutComplete(): Promise<boolean> {
    return await this.isVisible(this.confirmationMessage);
  }
}
import { expect, Page } from '@playwright/test';

export class CustomAssertions {
  static async assertUrlContains(page: Page, urlPart: string) {
    await expect(page).toHaveURL(new RegExp(urlPart));
  }

  static async assertElementVisible(page: Page, selector: string) {
    await expect(page.locator(selector)).toBeVisible();
  }

  static async assertElementContainsText(page: Page, selector: string, text: string) {
    await expect(page.locator(selector)).toContainText(text);
  }

  static async assertTextInPage(page: Page, text: string) {
    await expect(page.locator('body')).toContainText(text);
  }
}
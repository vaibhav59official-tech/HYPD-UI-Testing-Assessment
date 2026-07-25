import { Page } from '@playwright/test';
import { config } from '../../config/config';

export class WaitHelpers {
  static async waitForElement(page: Page, selector: string, timeout = config.timeouts.medium) {
    await page.locator(selector).waitFor({ state: 'visible', timeout });
  }

  static async waitForNavigation(page: Page, timeout = config.timeouts.medium) {
    await page.waitForLoadState('networkidle', { timeout });
  }

  static async waitForUrl(page: Page, urlPattern: string | RegExp, timeout = config.timeouts.medium) {
    await page.waitForURL(urlPattern, { timeout });
  }
}
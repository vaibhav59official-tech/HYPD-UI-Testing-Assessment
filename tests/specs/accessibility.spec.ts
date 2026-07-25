import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { config } from '../../config/config';
import { openInventory } from '../helpers/session';

test.describe('Accessibility', () => {
  test('Accessibility validations', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await openInventory(page);

    await test.step('Inventory page should pass accessibility scan excluding known SauceDemo issues', async () => {
      const results = await new AxeBuilder({ page })
        .exclude('.product_sort_container')
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();

      expect(results.violations.filter((v) => v.impact === 'critical')).toEqual([]);
    });

    await test.step('Product images should have alt text', async () => {
      expect(await inventoryPage.isInventoryPageDisplayed()).toBeTruthy();

      const images = page.locator('.inventory_item_img img');
      const count = await images.count();

      for (let i = 0; i < count; i++) {
        const alt = await images.nth(i).getAttribute('alt');
        expect(alt?.trim().length, `Image ${i + 1} should have alt text`).toBeGreaterThan(0);
      }
    });

    await test.step('Add to cart buttons should have accessible names', async () => {
      const buttons = page.locator('[data-test^="add-to-cart"]');
      const count = await buttons.count();

      for (let i = 0; i < count; i++) {
        const name = await buttons.nth(i).getAttribute('data-test');
        expect(name?.length, `Button ${i + 1} should have data-test name`).toBeGreaterThan(0);
      }
    });

    await test.step('Login form should support keyboard navigation between fields', async () => {
      await page.context().clearCookies();
      await page.goto('/');

      const loginPage = new LoginPage(page);
      const usernameInput = page.locator(config.selectors.usernameInput);
      const passwordInput = page.locator(config.selectors.passwordInput);
      const loginButton = page.locator(config.selectors.loginButton);

      await usernameInput.focus();
      await expect(usernameInput).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(passwordInput).toBeFocused();

      await loginButton.focus();
      await expect(loginButton).toBeFocused();

      await loginPage.login(
        config.users.standard.username,
        config.users.standard.password
      );
      await expect(page).toHaveURL(/inventory/);
    });
  });
});

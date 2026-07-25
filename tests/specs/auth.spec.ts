import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { config } from '../../config/config';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication and Access Control', () => {
  test('Authentication negative scenarios', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    await test.step('Invalid login', async () => {
      await loginPage.login('invalid_user', 'wrong_password');

      expect(await loginPage.isErrorMessageVisible()).toBeTruthy();
      const errorText = await loginPage.getErrorMessage();
      expect(errorText).toContain('Username and password do not match');
    });

    await test.step('Locked user', async () => {
      await loginPage.navigate();
      await loginPage.login(
        config.users.locked.username,
        config.users.locked.password
      );

      expect(await loginPage.isErrorMessageVisible()).toBeTruthy();
      const errorText = await loginPage.getErrorMessage();
      expect(errorText).toContain('locked out');
    });
  });

  test('Authentication flow', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.navigate();

    await test.step('Valid login', async () => {
      await loginPage.login(
        config.users.standard.username,
        config.users.standard.password
      );

      expect(await inventoryPage.isInventoryPageDisplayed()).toBeTruthy();
      await expect(page).toHaveURL(/inventory/);
    });

    await test.step('Logout', async () => {
      await page.locator('#react-burger-menu-btn').click();
      await page.locator(config.selectors.logoutLink).click();

      await expect(page).toHaveURL(/\/$/, { timeout: 10000 });
      expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();

      await page.goto('/inventory.html');
      await expect(page).toHaveURL(/\/$/);
      expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
      expect(await inventoryPage.isInventoryPageDisplayed()).toBeFalsy();
    });
  });
});

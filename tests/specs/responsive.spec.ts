import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { config } from '../../config/config';
import { openInventory } from '../helpers/session';

test.describe('Responsive Layout', () => {
  test('Responsive layout journey', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await test.step('Mobile viewport (375px) should display inventory', async () => {
      await page.setViewportSize({ width: 375, height: 812 });
      await openInventory(page);

      expect(await inventoryPage.isInventoryPageDisplayed()).toBeTruthy();
      await expect(page.locator(config.selectors.itemName).first()).toBeVisible();
    });

    await test.step('Tablet viewport (768px) should display product grid and cart badge', async () => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await inventoryPage.addProductToCart('Sauce Labs Backpack');

      await expect(page.locator(config.selectors.cartBadge)).toBeVisible();
      await expect(page.locator(config.selectors.inventoryContainer)).toBeVisible();
    });
  });
});

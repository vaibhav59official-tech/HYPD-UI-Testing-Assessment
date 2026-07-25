import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { openInventory } from '../helpers/session';

test.describe('Product Inventory Behavior', () => {
  test('Inventory journey', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await openInventory(page);

    await test.step('Inventory items should render with essential information', async () => {
      const names = await inventoryPage.getProductNames();
      const prices = await inventoryPage.getProductPrices();

      expect(names.length).toBeGreaterThan(0);
      expect(prices.length).toBeGreaterThan(0);
      expect(names.length).toBe(prices.length);

      names.forEach((name) => {
        expect(name.length).toBeGreaterThan(0);
      });

      prices.forEach((price) => {
        expect(price).toBeGreaterThan(0);
      });
    });

    await test.step('Sort by price (low to high) should order products correctly', async () => {
      await inventoryPage.sortBy('lohi');

      const sortedPrices = await inventoryPage.getProductPrices();
      const isAscending = sortedPrices.every(
        (price, i) => i === 0 || sortedPrices[i - 1] <= price
      );
      expect(isAscending).toBeTruthy();
    });

    await test.step('Product detail page should match selected inventory item', async () => {
      const inventoryNames = await inventoryPage.getProductNames();
      const selectedProduct = inventoryNames[0];

      await inventoryPage.openProductDetail(selectedProduct);

      await expect(page).toHaveURL(/inventory-item\.html/);
      const detailName = await page.locator('.inventory_details_name').textContent();
      expect(detailName).toContain(selectedProduct);
    });
  });
});

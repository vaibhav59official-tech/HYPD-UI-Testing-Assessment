import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { testProducts } from '../data/testData';
import { openInventory } from '../helpers/session';

test.describe('Cart Behavior', () => {
  test('Cart journey', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await openInventory(page);

    await test.step('Add products', async () => {
      await inventoryPage.addProductToCart(testProducts.backpack.name);
      await inventoryPage.addProductToCart(testProducts.bikeLight.name);
    });

    await test.step('Verify count', async () => {
      const cartCount = await inventoryPage.getCartBadgeCount();
      expect(cartCount).toBe(2);
    });

    await test.step('Verify product names in cart', async () => {
      await cartPage.openCart();

      expect(await cartPage.getCartItemCount()).toBe(2);
      expect(await cartPage.isProductInCart(testProducts.backpack.name)).toBeTruthy();
      expect(await cartPage.isProductInCart(testProducts.bikeLight.name)).toBeTruthy();
    });

    await test.step('Remove item', async () => {
      await cartPage.removeProductFromCart(testProducts.backpack.name);
    });

    await test.step('Verify updated cart', async () => {
      expect(await cartPage.getCartItemCount()).toBe(1);
      expect(await cartPage.isProductInCart(testProducts.backpack.name)).toBeFalsy();
      expect(await cartPage.isProductInCart(testProducts.bikeLight.name)).toBeTruthy();
    });
  });
});

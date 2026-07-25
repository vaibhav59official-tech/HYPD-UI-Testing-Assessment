import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { testProducts, checkoutData } from '../data/testData';
import { openInventory } from '../helpers/session';

test.describe('Checkout Journey', () => {
  test('Checkout happy path', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await openInventory(page);

    await test.step('Add products and proceed to checkout', async () => {
      await inventoryPage.addProductToCart(testProducts.backpack.name);
      await inventoryPage.addProductToCart(testProducts.bikeLight.name);
      await cartPage.openCart();
      await cartPage.proceedToCheckout();
    });

    await test.step('Fill valid customer info and verify checkout summary', async () => {
      await checkoutPage.fillCheckoutInfo(
        checkoutData.validCustomer.firstName,
        checkoutData.validCustomer.lastName,
        checkoutData.validCustomer.zipCode
      );
      await checkoutPage.clickContinue();

      const summary = await checkoutPage.getCheckoutSummaryValues();
      expect(summary.items.length).toBe(2);
      expect(summary.subtotal).toBeGreaterThan(0);
      expect(summary.tax).toBeGreaterThan(0);
      expect(summary.total).toBeCloseTo(summary.subtotal + summary.tax, 2);
      expect(summary.items).toEqual(
        expect.arrayContaining([
          expect.stringContaining(testProducts.backpack.name),
          expect.stringContaining(testProducts.bikeLight.name),
        ])
      );
    });

    await test.step('Finish checkout and verify confirmation message', async () => {
      await checkoutPage.clickFinish();

      expect(await checkoutPage.isCheckoutComplete()).toBeTruthy();
      const confirmationMsg = await checkoutPage.getConfirmationMessage();
      expect(confirmationMsg).toContain('Thank you');
    });
  });

  test('Checkout validation errors', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await openInventory(page);
    await inventoryPage.addProductToCart(testProducts.backpack.name);
    await cartPage.openCart();
    await cartPage.proceedToCheckout();

    await test.step('Missing first name should show error', async () => {
      await checkoutPage.fillCheckoutInfo(
        checkoutData.missingFirstName.firstName,
        checkoutData.missingFirstName.lastName,
        checkoutData.missingFirstName.zipCode
      );
      await checkoutPage.clickContinue();

      expect(await checkoutPage.isErrorMessageVisible()).toBeTruthy();
      const errorMsg = await checkoutPage.getErrorMessage();
      expect(errorMsg).toContain('First Name');
    });

    await test.step('Empty last name should show error', async () => {
      await checkoutPage.fillCheckoutInfo('John', '', '12345');
      await checkoutPage.clickContinue();

      expect(await checkoutPage.isErrorMessageVisible()).toBeTruthy();
      const errorMsg = await checkoutPage.getErrorMessage();
      expect(errorMsg).toContain('Last Name');
    });

    await test.step('Empty postal code should show error', async () => {
      await checkoutPage.fillCheckoutInfo('John', 'Doe', '');
      await checkoutPage.clickContinue();

      expect(await checkoutPage.isErrorMessageVisible()).toBeTruthy();
      const errorMsg = await checkoutPage.getErrorMessage();
      expect(errorMsg).toContain('Postal Code');
    });
  });
});

import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { config } from '../../config/config';

export class CartPage extends BasePage {
  readonly cartItem = config.selectors.cartItem;
  readonly checkoutButton = config.selectors.checkoutButton;
  readonly removeButton = config.selectors.removeButton;

  constructor(page: Page) {
    super(page);
  }

  async openCart() {
    await this.click(config.selectors.cartLink);
  }

  async getCartItemCount(): Promise<number> {
    const items = await this.page.locator(this.cartItem).count();
    return items;
  }

  async isProductInCart(productName: string): Promise<boolean> {
    const product = this.page.locator(this.cartItem).filter({ hasText: productName });
    return await product.isVisible();
  }

  async removeProductFromCart(productName: string) {
    const product = this.page.locator(this.cartItem).filter({ hasText: productName });
    const removeButton = product.locator(config.selectors.removeButton);
    await removeButton.click();
  }

  async getCartTotal(): Promise<string> {
    return await this.getText('.summary_total_label');
  }

  async proceedToCheckout() {
    await this.click(this.checkoutButton);
  }

  async getProductName(productName: string): Promise<string> {
    const product = this.page.locator(this.cartItem).filter({ hasText: productName });
    return (await product.locator('.inventory_item_name').textContent())?.trim() || '';
  }

  async getProductPrice(productName: string): Promise<string> {
    const product = this.page.locator(this.cartItem).filter({ hasText: productName });
    return (await product.locator('.inventory_item_price').textContent())?.trim() || '';
  }
}
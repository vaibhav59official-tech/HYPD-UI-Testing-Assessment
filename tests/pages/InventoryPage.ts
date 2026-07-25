import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { config } from '../../config/config';

export class InventoryPage extends BasePage {
  readonly inventoryContainer = config.selectors.inventoryContainer;
  readonly inventoryItem = config.selectors.inventoryItem;
  readonly addToCartButton = config.selectors.addToCartButton;
  readonly removeButton = config.selectors.removeButton;
  readonly cartBadge = config.selectors.cartBadge;
  readonly sortDropdown = '.product_sort_container';

  constructor(page: Page) {
    super(page);
  }

  async isInventoryPageDisplayed(): Promise<boolean> {
    return await this.isVisible(this.inventoryContainer);
  }

  async addProductToCart(productName: string) {
    const product = this.page.locator(this.inventoryItem).filter({ hasText: productName });
    const addButton = product.locator(this.addToCartButton);
    await addButton.click();
  }

  async removeProductFromCart(productName: string) {
    const product = this.page.locator(this.inventoryItem).filter({ hasText: productName });
    const removeButton = product.locator(this.removeButton);
    await removeButton.click();
  }

  async getCartBadgeCount(): Promise<number> {
    const badgeText = await this.getText(this.cartBadge);
    return parseInt(badgeText, 10);
  }

  async openProductDetail(productName: string) {
    const product = this.page.locator(this.inventoryItem).filter({ hasText: productName });
    await product.locator(config.selectors.itemName).click();
  }

  async sortBy(sortOption: string) {
    await this.page.locator(this.sortDropdown).selectOption(sortOption);
  }

  async getProductPrices(): Promise<number[]> {
    const priceElements = await this.page.locator('.inventory_item_price').all();
    const prices: number[] = [];
    
    for (const element of priceElements) {
      const text = await element.textContent();
      const price = parseFloat(text?.replace('$', '') || '0');
      prices.push(price);
    }
    
    return prices;
  }

  async getProductNameAndPrice(productName: string): Promise<{ name: string; price: string }> {
    const product = this.page.locator(this.inventoryItem).filter({ hasText: productName });
    const name = (await product.locator(config.selectors.itemName).textContent())?.trim() || '';
    const price = (await product.locator(config.selectors.itemPrice).textContent())?.trim() || '';
    return { name, price };
  }

  async getProductNames(): Promise<string[]> {
    const nameElements = await this.page.locator(config.selectors.itemName).all();
    const names: string[] = [];
    
    for (const element of nameElements) {
      const text = await element.textContent();
      if (text) names.push(text);
    }
    
    return names;
  }
}
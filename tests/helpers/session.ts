import { expect, Page } from '@playwright/test';

export async function openInventory(page: Page) {
  await page.goto('/inventory.html');
  await expect(page).toHaveURL(/inventory/);
}

import { chromium, type FullConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { LoginPage } from './tests/pages/LoginPage';
import { config } from './config/config';

async function globalSetup(_config: FullConfig) {
  const authFile = path.join(__dirname, '.auth', 'standard-user.json');
  fs.mkdirSync(path.dirname(authFile), { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL: config.baseURL });
  const page = await context.newPage();
  const loginPage = new LoginPage(page);

  await loginPage.navigate();
  await loginPage.login(
    config.users.standard.username,
    config.users.standard.password
  );
  await page.waitForURL(/inventory/);
  await context.storageState({ path: authFile });
  await browser.close();
}

export default globalSetup;

import { test } from '@playwright/test';

test('capture screenshots', async ({ page }) => {
  await page.goto('/investments');
  await page.waitForSelector('canvas', { state: 'visible', timeout: 15000 });
  await page.waitForTimeout(2000); // Wait for animations to settle
  await page.screenshot({ path: 'investments_desktop.png', fullPage: true });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/investments');
  await page.waitForSelector('canvas', { state: 'visible', timeout: 15000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'investments_mobile.png', fullPage: true });
});

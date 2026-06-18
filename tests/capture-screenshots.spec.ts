import { test, expect } from '@playwright/test';

test('Investments Screenshot Capture', async ({ page }) => {
  test.setTimeout(120000);

  await page.goto('http://localhost:3002/investments');

  // Wait for the loading state to disappear and canvas to appear
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible({ timeout: 60000 });

  // Wait for animations to settle
  await page.waitForTimeout(10000);

  console.log('Capturing desktop screenshot...');
  await page.screenshot({ path: 'investments_active_desktop.png' });

  console.log('Capturing mobile screenshot...');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'investments_active_mobile.png' });

  expect(page.url()).toContain('/investments');
});

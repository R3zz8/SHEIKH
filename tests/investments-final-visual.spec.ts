import { test, expect } from '@playwright/test';

test('Investments Final Visual', async ({ page }) => {
  page.on('console', msg => {
    console.log(`[BROWSER ${msg.type()}] ${msg.text()}`);
  });

  // Set timeout for the whole test
  test.setTimeout(60000);

  await page.goto('/investments', { waitUntil: 'networkidle' });

  // Wait for initial load
  await page.waitForTimeout(5000);

  // Check for canvas
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible({ timeout: 15000 });
  console.log('Canvas is visible');

  // Try to scroll
  await page.mouse.wheel(0, 1000);
  await page.waitForTimeout(2000);

  console.log('URL after scroll:', page.url());

  // Take screenshots without fullPage to avoid font loading hangs if possible
  await page.screenshot({ path: 'investments-desktop-final.png' });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'investments-mobile-final.png' });

  expect(page.url()).toContain('/investments');
});

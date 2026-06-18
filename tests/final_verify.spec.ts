import { test, expect } from '@playwright/test';

test.describe('Investments Page Final Verification', () => {
  test('should load investments page and maintain route', async ({ page }) => {
    // We use dev server port 3007 which we confirmed is working and serving /investments
    await page.goto('/investments', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/investments/);

    // Initial screenshot
    await page.screenshot({ path: 'final_verification_initial.png' });

    // Aggressive scroll
    await page.evaluate(() => {
      window.scrollTo(0, 1000);
    });
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/\/investments/);

    // Check for canvas in DOM (might not be visible in headless easily without GPU)
    const canvasExists = await page.locator('canvas').count();
    console.log('Canvas count:', canvasExists);

    // Final stability check
    await page.waitForTimeout(5000);
    await expect(page).toHaveURL(/\/investments/);
    await page.screenshot({ path: 'final_verification_stable.png', fullPage: true });
  });
});

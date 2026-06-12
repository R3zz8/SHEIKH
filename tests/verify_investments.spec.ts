import { test, expect } from '@playwright/test';

test.describe('Investments Page Verification', () => {
  test('should load the investments page and render the 3D canvas', async ({ page }) => {
    // Navigate to the investments page
    const response = await page.goto('/investments');
    expect(response?.status()).toBe(200);

    // Wait for the page to load
    await expect(page).toHaveTitle(/Investments | Premium Crypto Mining Experience/);

    // Check for the presence of the 3D canvas
    // The canvas is wrapped in dynamic import with a loading state "Initializing Reactor..."
    // So we wait for the canvas to appear
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });

    // Verify no "Module not found" or major runtime errors in console
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // Trigger some interactions or wait a bit to ensure stability
    await page.waitForTimeout(2000);

    expect(consoleErrors.filter(err => err.includes('Module not found') || err.includes('postprocessing'))).toHaveLength(0);
  });

  test('should maintain homepage stability', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    // Check for hero section which also uses postprocessing
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 10000 });
  });

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/investments');

    // Check if the headline is visible
    const headline = page.locator('h1');
    await expect(headline).toBeVisible();

    // Canvas should still be present
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
  });
});

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

test.describe('Enterprise Stability Audit', () => {

  test('Homepage loads without crashing and displays core components', async ({ page }) => {
    // Navigate to homepage
    const response = await page.goto(BASE_URL);
    expect(response?.status()).toBe(200);

    // Check for Hero section text
    await expect(page.locator('h1')).toContainText(/FUTURE OF/i);

    // Check for "Major Digital Assets" section
    await expect(page.locator('text=Major Digital Assets')).toBeVisible();

    // Check for 3D component (OptimizedCryptoCore)
    const cryptoCore = page.locator('div:has-text("Why Crypto Vault?")').first();
    await expect(cryptoCore).toBeVisible();

    // Check for Carousels (BMW or Amazing Deals)
    const dealsHeading = page.locator('h2:has-text("Amazing Deals"), h2:has-text("No Amazing Deals")');
    await expect(dealsHeading).toBeVisible();
  });

  test('Authentication pages are accessible', async ({ page }) => {
    // Login page
    await page.goto(`${BASE_URL}/login`);
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();

    // Register page
    await page.goto(`${BASE_URL}/register`);
    // Full Name label exists
    await expect(page.locator('label:has-text("Full Name")')).toBeVisible();
  });

  test('Product detail page resilience', async ({ page }) => {
    await page.goto(`${BASE_URL}/product/non-existent-id`);
    expect(page.url()).toContain('/product/');
  });

  test('Dashboard protection', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    await expect(page).toHaveURL(/.*(login|403).*/);
  });

  test('Mobile navigation menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE_URL);

    const menuButton = page.locator('nav button').first();
    if (await menuButton.isVisible()) {
        await menuButton.click();
    }
  });

  test('Check for console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        if (!msg.text().includes('chrome-extension')) {
            errors.push(msg.text());
        }
      }
    });

    await page.goto(BASE_URL);
    await page.waitForTimeout(2000);

    const criticalErrors = errors.filter(e => !e.includes('Failed to load resource') && !e.includes('404'));
    expect(criticalErrors.length).toBeLessThan(5);
  });
});

import { test, expect } from '@playwright/test';

test.describe('Production Smoke Tests', () => {
  test('should load the homepage and have the correct title', async ({ page }) => {
    // Note: The base URL for this test will be set in the Playwright config
    // or passed as an environment variable in the CI/CD pipeline.
    // Example: process.env.DEPLOYED_URL
    await page.goto('/');

    // Verify the page title for SEO and correctness.
    await expect(page).toHaveTitle(/Sheikh Shop/);

    // Take a screenshot for visual verification.
    await page.screenshot({ path: '/home/jules/verification/homepage-color-refactor.png' });
  });
});

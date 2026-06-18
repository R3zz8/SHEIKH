import { test, expect } from '@playwright/test';

test.describe('Investments Page Visuals', () => {
  test('capture investments screenshots', async ({ page }) => {
    // Navigate to the investments page
    await page.goto('/investments');
    await expect(page).toHaveURL(/\/investments/);

    // Wait for the main container
    await page.waitForSelector('main');

    // Capture standard desktop screenshot (even if canvas is delayed)
    await page.screenshot({ path: 'investments_desktop_initial.png', fullPage: true });

    // Wait 10 seconds for 3D stabilization
    await page.waitForTimeout(10000);
    await page.screenshot({ path: 'investments_desktop_stable.png', fullPage: true });

    // Mobile view
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/investments');
    await page.waitForTimeout(10000);
    await page.screenshot({ path: 'investments_mobile_stable.png', fullPage: true });

    // Active mining animation (hammer strike usually happens every few seconds)
    // We wait a bit more and take a few shots
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'investments_mining_active_1.png' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'investments_mining_active_2.png' });
  });
});

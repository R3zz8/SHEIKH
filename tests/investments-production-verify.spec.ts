import { test, expect } from '@playwright/test';

test('Investments Page Production Check', async ({ page }) => {
    // 1. Navigate to /investments
    await page.goto('/investments', { waitUntil: 'domcontentloaded' });

    // 2. Initial Stability Check
    await expect(page).toHaveURL(/\/investments/);
    console.log('Successfully reached /investments');

    // 3. Wait for hydration and 3D Canvas
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    console.log('3D Canvas is visible');

    // 4. Interaction Stability Test: Aggressive Scroll
    console.log('Testing scroll stability...');
    await page.evaluate(async () => {
        for (let i = 0; i < 10; i++) {
            window.scrollBy(0, 300);
            await new Promise(r => setTimeout(r, 100));
        }
    });

    // 5. Final URL Verification
    await expect(page).toHaveURL(/\/investments/);
    console.log('URL remained stable at /investments after scroll');

    // 6. Interaction Test: Button click (should NOT navigate away unless explicit)
    const miningButton = page.getByRole('button', { name: /Start Mining Now/i });
    if (await miningButton.isVisible()) {
        await miningButton.click();
        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(/\/investments/);
        console.log('Still on /investments after clicking Mining button');
    }

    // 7. Capture Production Screenshots
    await page.screenshot({ path: 'investments-desktop.png', fullPage: true });

    // Mobile Viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(2000); // Allow re-render
    await page.screenshot({ path: 'investments-mobile.png' });
    console.log('Screenshots captured');
});

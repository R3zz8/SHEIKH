import { test, expect } from '@playwright/test';

test.describe('Investments Page Stability', () => {
  test('should stay on /investments during scroll and interaction', async ({ page }) => {
    // Navigate to the investments page
    await page.goto("/investments");
    await expect(page).toHaveURL(/\/investments/);

    // Wait for the loading state to appear and then disappear
    // The loading state has text "Initializing Reactor..."
    const loadingText = page.locator('text=Initializing Reactor...');
    // It might be too fast to catch, so we use a soft check or just wait for the canvas

    // Wait for the 3D scene canvas to be visible with a generous timeout
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 30000 });

    // Ensure the loading state is gone
    await expect(loadingText).not.toBeVisible({ timeout: 10000 });

    // Scroll down aggressively
    await page.evaluate(async () => {
      for (let i = 0; i < 15; i++) {
        window.scrollBy(0, 400);
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    });

    // Verify URL still remains /investments
    await expect(page).toHaveURL(/\/investments/);

    // Interaction: Click and drag on the canvas to simulate user interaction
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + 150, box.y + box.height / 2 + 150, { steps: 20 });
      await page.mouse.up();
    }

    // Hard refresh check
    await page.reload();
    await expect(page).toHaveURL(/\/investments/);
    await expect(canvas).toBeVisible({ timeout: 30000 });

    // Final URL stability check
    await page.waitForTimeout(3000);
    await expect(page).toHaveURL(/\/investments/);
  });

  test('mobile touch interaction stability', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/investments");
    await expect(page).toHaveURL(/\/investments/);

    // Wait for canvas
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 30000 });

    // Simulation: Aggressive touch scrolling
    for (let i = 0; i < 5; i++) {
        await page.mouse.move(187, 600);
        await page.mouse.down();
        await page.mouse.move(187, 100, { steps: 10 });
        await page.mouse.up();
        await page.waitForTimeout(200);
    }

    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/\/investments/);
  });
});

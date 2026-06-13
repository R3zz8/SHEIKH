import { test, expect } from '@playwright/test';

test('verify investments page 3d scene', async ({ page }) => {
  // Listen for console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`Browser Error: ${msg.text()}`);
      // Log full error details if available
      const location = msg.location();
      console.log(`  at ${location.url}:${location.lineNumber}:${location.columnNumber}`);
    }
  });

  page.on('pageerror', error => {
    console.log(`Page Error: ${error.message}`);
  });

  // Go to the investments page
  await page.goto('http://localhost:3000/investments');

  // Wait for some time to allow the scene to render
  await page.waitForTimeout(5000);

  // Check if the canvas exists
  const canvas = await page.locator('canvas');
  const count = await canvas.count();
  console.log(`Canvas count: ${count}`);

  // Take a screenshot
  await page.screenshot({ path: 'investments-debug-v2.png', fullPage: true });

  if (count > 0) {
      // Check if it's visible
      await expect(canvas.first()).toBeVisible();
      console.log('Canvas is visible');
  } else {
      console.log('Canvas NOT found');
  }
});

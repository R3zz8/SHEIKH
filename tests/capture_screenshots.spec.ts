import { test } from '@playwright/test';

const viewports = [
  { width: 320, height: 800 },
  { width: 344, height: 800 },
  { width: 360, height: 800 },
  { width: 375, height: 800 },
  { width: 390, height: 800 },
  { width: 393, height: 800 },
  { width: 414, height: 800 },
  { width: 430, height: 800 },
  { width: 768, height: 1024 }, // Tablet
  { width: 1280, height: 800 }, // Desktop
];

test('capture screenshots', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });

  // Find the section that contains "PREMIUM INVESTING"
  const banner = page.locator('section', { hasText: 'PREMIUM INVESTING' }).first();

  // Wait for the banner to be attached at least
  await banner.waitFor({ state: 'attached' });

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(3000); // Wait for any layout shifts/animations
    await banner.screenshot({ path: `banner-${viewport.width}-final.png` });
  }
});

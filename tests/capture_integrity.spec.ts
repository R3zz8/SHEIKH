import { test } from '@playwright/test';

test('capture tablet and desktop', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  const banner = page.locator('section', { hasText: 'PREMIUM INVESTING' }).first();
  await banner.waitFor({ state: 'attached' });

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(5000);
  await banner.screenshot({ path: `banner-768-final.png` });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(5000);
  await banner.screenshot({ path: `banner-1280-final.png` });
});

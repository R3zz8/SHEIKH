import { test, expect } from '@playwright/test';

const viewports = [
  { width: 320, height: 568, name: 'mobile_320' },
  { width: 375, height: 667, name: 'mobile_375' },
  { width: 430, height: 932, name: 'mobile_430' },
  { width: 768, height: 1024, name: 'tablet_768' },
  { width: 1024, height: 1366, name: 'tablet_1024' },
  { width: 1440, height: 900, name: 'desktop_1440' },
];

test.describe('Auth UI Baseline', () => {
  for (const viewport of viewports) {
    test(`Capture Login baseline - ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/login');
      // Wait for any animations to settle
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `baseline_login_${viewport.name}.png`, fullPage: true });
    });

    test(`Capture Register baseline - ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/register');
      // Wait for any animations to settle
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `baseline_register_${viewport.name}.png`, fullPage: true });
    });
  }
});

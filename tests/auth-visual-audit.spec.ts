import { test, expect } from '@playwright/test';

const viewports = [
  { width: 320, height: 568, name: 'mobile_320' },
  { width: 360, height: 640, name: 'mobile_360' },
  { width: 375, height: 667, name: 'mobile_375' },
  { width: 390, height: 844, name: 'mobile_390' },
  { width: 414, height: 896, name: 'mobile_414' },
  { width: 430, height: 932, name: 'mobile_430' },
  { width: 768, height: 1024, name: 'tablet_768' },
  { width: 1024, height: 768, name: 'desktop_1024' },
  { width: 1440, height: 900, name: 'desktop_1440' },
];

test.describe('Auth Visual Audit', () => {
  test.setTimeout(120000);

  for (const viewport of viewports) {
    test(`Audit Login Page - ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('http://localhost:3001/login', { waitUntil: 'load' });
      // Wait for logo animation to finish
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `auth_login_${viewport.name}.png`, fullPage: false });
    });

    test(`Audit Register Page - ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('http://localhost:3001/register', { waitUntil: 'load' });
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `auth_register_${viewport.name}.png`, fullPage: false });
    });
  }
});

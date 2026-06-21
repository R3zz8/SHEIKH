import { test, expect } from '@playwright/test';

const viewports = [
  { width: 360, height: 640, name: 'mobile_360' },
  { width: 390, height: 844, name: 'mobile_390' },
  { width: 414, height: 896, name: 'mobile_414' },
];

test.describe('Auth Visual Audit - Missing Viewports', () => {
  test.setTimeout(120000);

  for (const viewport of viewports) {
    test(`Audit Login Page - ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('http://localhost:3001/login', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `auth_login_${viewport.name}.png`, fullPage: false });
    });

    test(`Audit Register Page - ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('http://localhost:3001/register', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `auth_register_${viewport.name}.png`, fullPage: false });
    });
  }
});

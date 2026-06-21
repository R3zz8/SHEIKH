
import { test, expect } from '@playwright/test';

test.describe('Authentication Engineering Audit', () => {
  const viewports = [
    { name: 'Desktop (1440x900)', width: 1440, height: 900 },
    { name: 'Tablet (768x1024)', width: 768, height: 1024 },
    { name: 'Mobile (390x844)', width: 390, height: 844 },
    { name: 'Small Mobile (320x568)', width: 320, height: 568 },
  ];

  for (const vp of viewports) {
    test(`Audit ${vp.name}`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const consoleWarnings: string[] = [];

      page.on('console', msg => {
        const text = msg.text();
        if (msg.type() === 'error') {
          consoleErrors.push(text);
          // console.log(`[CONSOLE ERROR][${vp.name}]: ${text}`);
        }
        if (msg.type() === 'warning' || text.includes('Hydration')) {
          consoleWarnings.push(text);
        }
      });

      page.on('pageerror', err => {
        consoleErrors.push(err.message);
        console.log(`[PAGE ERROR][${vp.name}]: ${err.message}`);
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });

      // Use 'load' instead of 'networkidle' for reliability in dev
      await page.goto('http://localhost:3000/login', { waitUntil: 'load', timeout: 60000 });

      // Wait for background to settle
      await page.waitForTimeout(3000);

      const hydrationWarnings = consoleWarnings.filter(w => w.toLowerCase().includes('hydration'));
      expect(hydrationWarnings, `Hydration warnings found on ${vp.name}: ${hydrationWarnings.join(', ')}`).toHaveLength(0);

      const criticalErrors = consoleErrors.filter(err =>
        !err.includes('401') &&
        !err.includes('404') &&
        !err.includes('cdn-cgi') &&
        !err.includes('Cloudinary')
      );
      expect(criticalErrors, `Critical runtime errors found on ${vp.name}: ${criticalErrors.join(', ')}`).toHaveLength(0);

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow, `Horizontal overflow detected on ${vp.name}`).toBe(false);

      if (vp.width < 1024) {
        const backButton = page.locator('text=BACK TO HOME');
        await expect(backButton).toBeVisible();
      } else {
        const header = page.locator('header');
        await expect(header).toBeVisible();
      }

      await page.screenshot({ path: `audit_${vp.name.replace(/[^a-z0-9]/gi, '_')}.png`, fullPage: true });
    });
  }
});

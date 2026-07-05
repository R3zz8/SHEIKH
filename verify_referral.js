const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();

  // Go to homepage
  await page.goto('http://localhost:3000');
  await page.waitForLoadState('networkidle');

  // Scroll down to find the ReferralMobileCard
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/home/jules/verification/mobile_scroll.png', fullPage: true });

  // Check Desktop
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const desktopPage = await desktopContext.newPage();
  await desktopPage.goto('http://localhost:3000');
  await desktopPage.waitForLoadState('networkidle');

  // Hover over the Beacon to see the panel
  // The beacon is usually bottom right
  await desktopPage.mouse.move(1350, 800);
  await desktopPage.waitForTimeout(1000);
  await desktopPage.screenshot({ path: '/home/jules/verification/desktop_final.png' });

  await browser.close();
})();

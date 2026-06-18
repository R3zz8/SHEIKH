
import { test, expect } from '@playwright/test';

test('verify investments route stability and log transitions', async ({ page }) => {
  console.log('Navigating to /investments...');

  page.on('console', msg => {
    console.log(`BROWSER CONSOLE: ${msg.text()}`);
  });

  page.on('framenavigated', frame => {
    console.log(`Frame navigated to: ${frame.url()}`);
  });

  await page.goto("/investments");

  console.log(`Initial URL: ${page.url()}`);

  // Wait and see if it changes
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(200);
    console.log(`URL after ${i*200}ms: ${page.url()}`);
    if (page.url().endsWith('/') && !page.url().includes('investments')) {
       console.log('REDIRECT DETECTED!');
    }
  }

  // Scroll
  console.log('Scrolling...');
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(1000);
  console.log(`URL after scroll: ${page.url()}`);

  expect(page.url()).toContain('/investments');
});

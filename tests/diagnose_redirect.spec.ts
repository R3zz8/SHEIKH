
import { test, expect } from '@playwright/test';

test('diagnose redirect nature', async ({ page }) => {
  const requests: any[] = [];
  page.on('request', request => {
    requests.push({
      url: request.url(),
      method: request.method(),
    });
  });

  page.on('response', response => {
    if (response.status() >= 300 && response.status() <= 399) {
      console.log(`REDIRECT DETECTED: ${response.url()} -> ${response.headers()['location']} (Status: ${response.status()})`);
    }
  });

  console.log('Navigating to /investments...');
  await page.goto('http://localhost:3000/investments', { waitUntil: 'domcontentloaded' }).catch(e => console.log('Navigation failed as expected if redirected: ' + e.message));

  console.log(`Final URL: ${page.url()}`);

  await page.waitForTimeout(2000);
  console.log(`Final URL after 2s: ${page.url()}`);
});

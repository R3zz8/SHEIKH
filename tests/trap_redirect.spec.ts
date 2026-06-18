
import { test, expect } from '@playwright/test';

test('trap client-side redirect stack trace', async ({ page }) => {
  await page.addInitScript(() => {
    const originalPushState = window.history.pushState;
    window.history.pushState = function(...args) {
      console.log('TRAPPED pushState:', args[2], new Error().stack);
      return originalPushState.apply(this, args);
    };

    const originalReplaceState = window.history.replaceState;
    window.history.replaceState = function(...args) {
      console.log('TRAPPED replaceState:', args[2], new Error().stack);
      return originalReplaceState.apply(this, args);
    };

    // Also watch window.location.href setters if possible (though harder to patch)
    // We can use beforeunload
    window.addEventListener('beforeunload', (event) => {
      console.log('UNLOAD DETECTED - redirecting to:', document.activeElement?.tagName, window.location.href);
    });
  });

  page.on('console', msg => {
    if (msg.text().includes('TRAPPED')) {
        console.log(`REDIRECT TRACE: ${msg.text()}`);
    } else {
        console.log(`BROWSER: ${msg.text()}`);
    }
  });

  console.log('Navigating to /investments...');
  await page.goto('http://localhost:3000/investments');

  // Wait for the redirect to happen
  await page.waitForTimeout(3000);
  console.log(`Final URL: ${page.url()}`);
});

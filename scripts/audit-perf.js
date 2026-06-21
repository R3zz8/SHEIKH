const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const client = await page.context().newCDPSession(page);
  await client.send('Performance.enable');

  await page.goto('http://localhost:3000/login');
  await page.waitForTimeout(5000);

  const performanceMetrics = await client.send('Performance.getMetrics');
  console.log('Performance Metrics:', JSON.stringify(performanceMetrics, null, 2));

  // Measure CLS
  const cls = await page.evaluate(async () => {
    return new Promise((resolve) => {
      let score = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            score += entry.value;
          }
        }
      }).observe({type: 'layout-shift', buffered: true});
      setTimeout(() => resolve(score), 1000);
    });
  });
  console.log('Cumulative Layout Shift (CLS):', cls);

  await browser.close();
})();

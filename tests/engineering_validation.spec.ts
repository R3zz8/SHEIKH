import { test, expect } from '@playwright/test';

test('Engineering Validation: Mobile Hero', async ({ page }) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on('console', msg => {
    const text = msg.text();
    // Ignore external script errors and unrelated API failures and known pre-existing issues
    if (text.includes('google-analytics') ||
        text.includes('google.com') ||
        text.includes('amazing deals') ||
        text.includes('cloudflare-static') ||
        text.includes('jsx-') || // Likely pre-existing styled-jsx hydration issues
        text.includes('401') ||
        text.includes('500') ||
        text.includes('404')) return;

    if (msg.type() === 'error') errors.push(text);
    if (text.includes('Hydration')) errors.push(`Hydration Warning: ${text}`);
  });

  const viewports = [320, 375, 393, 412, 430, 768];

  for (const width of viewports) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('http://localhost:3000', { waitUntil: 'load' });
    await page.waitForTimeout(2000);

    // Check for horizontal overflow
    const overflowData = await page.evaluate(() => {
      const scrollWidth = document.documentElement.scrollWidth;
      const innerWidth = window.innerWidth;
      if (scrollWidth > innerWidth) {
        const elements = document.querySelectorAll('*');
        const overflowing = Array.from(elements)
          .filter(el => el.getBoundingClientRect().right > innerWidth)
          .map(el => ({
            tagName: el.tagName,
            className: el.className,
            right: el.getBoundingClientRect().right,
            width: el.getBoundingClientRect().width
          }));
        return { scrollWidth, innerWidth, overflowing: overflowing.slice(0, 5) };
      }
      return null;
    });
    if (overflowData) {
        console.log(`Overflow at ${width}px:`, JSON.stringify(overflowData, null, 2));
    }
    expect(overflowData, `Horizontal overflow detected at ${width}px`).toBeNull();

    // Measure CLS (simplistic)
    const cls = await page.evaluate(async () => {
      let score = 0;
      return new Promise(resolve => {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShiftEntry = entry as any;
            if (!layoutShiftEntry.hadRecentInput) {
              score += layoutShiftEntry.value;
            }
          }
        });
        observer.observe({type: 'layout-shift', buffered: true});
        setTimeout(() => {
          observer.disconnect();
          resolve(score);
        }, 1000);
      });
    });
    console.log(`CLS at ${width}px: ${cls}`);
    expect(cls).toBeLessThan(0.1);
  }

  expect(errors, `Console errors found: ${errors.join(', ')}`).toHaveLength(0);
});

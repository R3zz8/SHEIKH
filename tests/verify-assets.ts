import { chromium } from 'playwright';

async function run() {
  console.log('--- STARTING HOMEPAGE AUDIT ---');
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();

  // Log browser console messages
  page.on('console', msg => {
    console.log(`[BROWSER CONSOLE]: ${msg.type()}: ${msg.text()}`);
  });

  // Log unhandled exceptions
  page.on('pageerror', err => {
    console.error(`[BROWSER EXCEPTION]: ${err.message}`);
    if (err.stack) console.error(err.stack);
  });

  try {
    console.log('Navigating to http://localhost:3000/ ...');
    await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

    // Wait for 6 seconds to let animations/Three.js render
    await page.waitForTimeout(6000);

    // Take screenshot of Home
    await page.screenshot({ path: 'public/verification_home.png' });
    console.log('Saved home screenshot to public/verification_home.png');

  } catch (error) {
    console.error('❌ Audit encountered a critical error:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();

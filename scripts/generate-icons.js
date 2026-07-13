const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const PUBLIC_DIR = path.join(__dirname, '../public');
const ICONS_DIR = path.join(PUBLIC_DIR, 'icons');
const SVG_PATH = path.join(PUBLIC_DIR, 'favicon.svg');

const targets = [
  { name: 'icon-16x16.png', size: 16, transparent: true },
  { name: 'icon-32x32.png', size: 32, transparent: true },
  { name: 'icon-48x48.png', size: 48, transparent: true }, // temporary, used for compiling favicon.ico
  { name: 'icon-192x192.png', size: 192, transparent: true },
  { name: 'icon-256x256.png', size: 256, transparent: true },
  { name: 'icon-384x384.png', size: 384, transparent: true },
  { name: 'icon-512x512.png', size: 512, transparent: true },
  { name: 'icon-1024x1024.png', size: 1024, transparent: true },
  { name: 'apple-touch-icon.png', size: 180, transparent: false, background: '#0a0a0b' },
  { name: 'maskable-icon.png', size: 192, transparent: true, maskable: true },
  { name: 'maskable-icon-512x512.png', size: 512, transparent: true, maskable: true },
  { name: 'og-image-square.png', size: 512, transparent: true }
];

async function generate() {
  console.log('Starting high-fidelity browser identity compilation...');

  if (!fs.existsSync(SVG_PATH)) {
    throw new Error(`Source SVG not found at: ${SVG_PATH}`);
  }

  const svgContent = fs.readFileSync(SVG_PATH, 'utf-8');

  // Launch headless browser
  const browser = await chromium.launch();
  const page = await browser.newPage();

  for (const target of targets) {
    const { name, size, transparent, background, maskable } = target;
    const destPath = path.join(ICONS_DIR, name);

    console.log(`Rendering ${name} (${size}x${size}px)...`);

    // We can adjust the SVG container to add safe padding for PWA maskable icons
    let finalSvg = svgContent;
    if (maskable) {
      // For PWA maskable icons, we apply an overall scaling down of 85% to ensure
      // that the main content is fully safe within the 80% circle, in case the OS
      // applies custom masking (rounded rect, teardrop, etc.).
      // We do this by embedding the core SVG in a group with transform="scale(0.85)" centered.
      finalSvg = svgContent.replace(
        '<g id="emblem-core">',
        '<g id="emblem-core" transform="translate(38.4, 38.4) scale(0.85)">'
      );
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          html, body {
            margin: 0;
            padding: 0;
            width: ${size}px;
            height: ${size}px;
            overflow: hidden;
            background: ${transparent ? 'transparent' : (background || '#000000')};
          }
          svg {
            width: 100%;
            height: 100%;
            display: block;
          }
        </style>
      </head>
      <body>
        ${finalSvg}
      </body>
      </html>
    `;

    await page.setViewportSize({ width: size, height: size });
    await page.setContent(htmlContent);

    // Ensure fonts and assets are fully painted
    await page.waitForTimeout(200);

    await page.screenshot({
      path: destPath,
      omitBackground: transparent,
      type: 'png'
    });

    console.log(`Saved pixel-perfect ${name} to ${destPath}`);
  }

  await browser.close();
  console.log('Playwright compilation complete.');
}

generate().catch(err => {
  console.error('Compilation failed:', err);
  process.exit(1);
});

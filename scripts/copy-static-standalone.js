const fs = require('fs');
const path = require('path');

function main() {
  const srcDir = path.join(__dirname, '../.next/static');
  const destDir = path.join(__dirname, '../.next/standalone/.next/static');

  console.log('--- NEXT.JS STANDALONE ASSET INTEGRATION ---');
  console.log(`Source static directory:      ${srcDir}`);
  console.log(`Destination static directory: ${destDir}`);

  // Check if source exists
  if (!fs.existsSync(srcDir)) {
    console.error('Error: Source static directory .next/static does not exist! Did the build fail?');
    process.exit(1);
  }

  try {
    // Ensure the destination parent and directory exists
    fs.mkdirSync(destDir, { recursive: true });

    // Copy directory recursively using cross-platform native Node.js cpSync
    fs.cpSync(srcDir, destDir, { recursive: true, force: true });

    console.log('✅ Static assets successfully integrated into Next.js standalone directory.');
    console.log('--- STANDALONE COMPATIBILITY COMPLETE ---');
  } catch (error) {
    console.error('❌ Failed to copy static assets to standalone directory:', error);
    process.exit(1);
  }
}

main();

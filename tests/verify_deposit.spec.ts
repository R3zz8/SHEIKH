import { test, expect } from '@playwright/test';

test('Deposit page loads and allows creating a payment', async ({ page }) => {
  // Go to login page first to authenticate
  await page.goto('http://localhost:3000/login');

  // Fill in login details (assuming there's a test user)
  // If not, we might need to create one or mock the session
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');

  // Wait for navigation to dashboard
  await page.waitForURL('**/dashboard');

  // Go to deposit page
  await page.goto('http://localhost:3000/user/deposit');

  // Check if page title is correct
  await expect(page.locator('h1')).toContainText('Crypto Deposit');

  // Enter amount
  await page.fill('input#amount', '20');

  // Click Deposit Now
  await page.click('button:has-text("Deposit Now")');

  // Wait for QR code or status to appear
  await expect(page.locator('text=Waiting for Deposit')).toBeVisible();

  // Check if address is displayed
  await expect(page.locator('code')).toBeVisible();
});

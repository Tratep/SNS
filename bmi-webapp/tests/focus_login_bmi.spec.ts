import { test, expect } from '@playwright/test';

test.describe.serial('Focus: Login & BMI Input', () => {
  const randomId = Math.floor(Math.random() * 10000);
  const user = {
    name: `Focus User ${randomId}`,
    email: `focus${randomId}@example.com`,
    password: 'password123'
  };

  test.beforeAll(async ({ browser }) => {
    // Register the user once before running these focused tests
    const page = await browser.newPage();
    await page.goto('/register');
    await page.fill('input[name="name"]', user.name);
    await page.fill('input[name="email"]', user.email);
    await page.fill('input[name="password"]', user.password);
    await page.click('button[type="submit"]');
    // Wait for redirect to login to ensure registration is complete
    await expect(page).toHaveURL(/.*login/);
    await page.close();
  });

  test('Test Login Functionality', async ({ page }) => {
    await page.goto('/login');
    
    // Check if Demo Credentials are shown
    await expect(page.getByText('Demo Account Credentials:')).toBeVisible();
    await expect(page.getByText('demo@example.com')).toBeVisible();

    await page.fill('input[name="email"]', user.email);
    await page.fill('input[name="password"]', user.password);
    await page.click('button[type="submit"]');
    
    // Verify login success by checking for Dashboard link or Home page content
    await expect(page.getByRole('link', { name: 'Go to Dashboard' })).toBeVisible();
  });

  test('Test Weight Input & Calculation', async ({ page }) => {
    // Login first (since tests are isolated)
    await page.goto('/login');
    await page.fill('input[name="email"]', user.email);
    await page.fill('input[name="password"]', user.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/');

    // Navigate to Calculator
    await page.goto('/calculator');
    
    // Test Input: Weight 70kg, Height 175cm
    await page.fill('input[name="weight"]', '70');
    await page.fill('input[name="height"]', '175');
    
    // Verify Real-time Calculation (BMI = 70 / (1.75 * 1.75) = 22.857...)
    await expect(page.getByText('Your BMI is: 22.86')).toBeVisible();
    await expect(page.getByText('Category: Normal')).toBeVisible();
    
    // Optional: Save to ensure the flow completes
    await page.click('button[type="submit"]');
    await expect(page.getByText('BMI Record Saved Successfully!')).toBeVisible();
  });
});

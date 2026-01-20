import { test, expect } from '@playwright/test';

test.describe.serial('BMI Web App User Journey', () => {
  // Generate a random user for this test run
  const randomId = Math.floor(Math.random() * 10000);
  const user = {
    name: `Test User ${randomId}`,
    email: `test${randomId}@example.com`,
    password: 'password123'
  };

  test('Case 1: Home Page Loads Successfully', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/BMI Web Application/);
    await expect(page.getByText('Track Your Health Journey')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Get Started' })).toBeVisible();
  });

  test('Case 2: User Registration', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="name"]', user.name);
    await page.fill('input[name="email"]', user.email);
    await page.fill('input[name="password"]', user.password);
    await page.click('button[type="submit"]');
    
    // Should redirect to login page
    await expect(page).toHaveURL(/.*login/);
    await expect(page.getByText('Sign in to your account')).toBeVisible();
  });

  test('Case 3: User Login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', user.email);
    await page.fill('input[name="password"]', user.password);
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard or home (depending on logic, usually home which then shows Dashboard button)
    // Based on page.tsx, if session exists, it shows "Go to Dashboard"
    await expect(page.getByRole('link', { name: 'Go to Dashboard' })).toBeVisible();
  });

  test('Case 4: Calculate BMI', async ({ page }) => {
    // Need to login first because each test is isolated by default in Playwright unless we share storage state
    // For simplicity, we'll re-login quickly or use the UI flow if we were running serially.
    // But Playwright tests are isolated. Let's just re-login.
    
    await page.goto('/login');
    await page.fill('input[name="email"]', user.email);
    await page.fill('input[name="password"]', user.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/');

    await page.goto('/calculator');
    await page.fill('input[name="weight"]', '70');
    await page.fill('input[name="height"]', '175');
    
    // Wait for calculation (useEffect)
    await expect(page.getByText('Your BMI is: 22.86')).toBeVisible();
    await expect(page.getByText('Category: Normal')).toBeVisible();
    
    // Save record
    await page.click('button[type="submit"]'); // "Save Result" button
    await expect(page.getByText('BMI Record Saved Successfully!')).toBeVisible();
  });

  test('Case 5: Dashboard Verification', async ({ page }) => {
    // Re-login
    await page.goto('/login');
    await page.fill('input[name="email"]', user.email);
    await page.fill('input[name="password"]', user.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/');

    await page.goto('/dashboard');
    
    // Check Latest BMI card
    await expect(page.getByText('22.86')).toBeVisible();
    await expect(page.getByText('Normal', { exact: true })).toBeVisible();
    
    // Check History List
    await expect(page.getByText('Weight: 70 kg')).toBeVisible();
    await expect(page.getByText('Height: 175 cm')).toBeVisible();
  });
});

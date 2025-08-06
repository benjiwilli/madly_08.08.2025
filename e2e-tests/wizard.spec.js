const { test, expect } = require('@playwright/test');

test.describe('Deal Intake Wizard Validation', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to deal intake wizard
    await page.goto('http://localhost:5173/deal-intake-wizard');
  });

  test('should block Next button when required fields are empty', async ({ page }) => {
    // Check that Next button is disabled initially
    const nextButton = page.getByRole('button', { name: /next/i });
    await expect(nextButton).toBeDisabled();
  });

  test('should block progression when description is too short', async ({ page }) => {
    // Fill in some required fields but leave description short
    await page.fill('[name="name"]', 'Test Deal');
    await page.fill('[name="target_company"]', 'Test Company');
    await page.fill('[name="deal_size_usd"]', '1000000');
    await page.selectOption('[name="sector"]', 'technology');
    await page.fill('[name="source"]', 'Direct Outreach');
    
    // Fill description with short text
    await page.fill('[name="description"]', 'Short');
    
    // Next button should still be disabled
    const nextButton = page.getByRole('button', { name: /next/i });
    await expect(nextButton).toBeDisabled();
    
    // Should show error message
    await expect(page.getByText(/description must be at least 10 characters/i)).toBeVisible();
  });

  test('should block progression when source is empty', async ({ page }) => {
    // Fill in required fields but leave source empty
    await page.fill('[name="name"]', 'Test Deal');
    await page.fill('[name="target_company"]', 'Test Company');
    await page.fill('[name="deal_size_usd"]', '1000000');
    await page.selectOption('[name="sector"]', 'technology');
    await page.fill('[name="description"]', 'This is a test description that meets the minimum length requirement.');
    
    // Leave source empty
    await page.fill('[name="source"]', '');
    
    // Next button should be disabled
    const nextButton = page.getByRole('button', { name: /next/i });
    await expect(nextButton).toBeDisabled();
    
    // Should show error message
    await expect(page.getByText(/deal source is required/i)).toBeVisible();
  });

  test('should enable Next button when all required fields are valid', async ({ page }) => {
    // Fill in all required fields with valid data
    await page.fill('[name="name"]', 'Test Deal');
    await page.fill('[name="target_company"]', 'Test Company');
    await page.fill('[name="deal_size_usd"]', '1000000');
    await page.selectOption('[name="sector"]', 'technology');
    await page.fill('[name="description"]', 'This is a test description that meets the minimum length requirement.');
    await page.fill('[name="source"]', 'Direct Outreach');
    
    // Next button should be enabled
    const nextButton = page.getByRole('button', { name: /next/i });
    await expect(nextButton).toBeEnabled();
  });

  test('should proceed to step 2 when validation passes', async ({ page }) => {
    // Fill in all required fields
    await page.fill('[name="name"]', 'Test Deal');
    await page.fill('[name="target_company"]', 'Test Company');
    await page.fill('[name="deal_size_usd"]', '1000000');
    await page.selectOption('[name="sector"]', 'technology');
    await page.fill('[name="description"]', 'This is a test description that meets the minimum length requirement.');
    await page.fill('[name="source"]', 'Direct Outreach');
    
    // Click Next
    await page.click('text=Next');
    
    // Should be on step 2 (file upload)
    await expect(page.getByText(/financial data upload/i)).toBeVisible();
  });

  test('should show required field indicators', async ({ page }) => {
    // Check that required fields are marked with asterisk
    await expect(page.getByText(/deal name \*/i)).toBeVisible();
    await expect(page.getByText(/target company \*/i)).toBeVisible();
    await expect(page.getByText(/description \*/i)).toBeVisible();
    await expect(page.getByText(/deal source \*/i)).toBeVisible();
  });
}); 
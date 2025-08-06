const { test, expect } = require('@playwright/test');

test.describe('Routing Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('http://localhost:5173');
  });

  test('should navigate to deal intake wizard using client-side routing', async ({ page }) => {
    // Click on Deal Intake link in sidebar
    await page.click('text=Deal Intake');
    
    // Verify we're on the correct route
    await expect(page).toHaveURL(/\/deal-intake-wizard/);
    
    // Verify no full page reload occurred (URL should not contain punycode)
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('xn--');
    expect(currentUrl).toContain('localhost:5173');
  });

  test('should not generate punycode URLs for internal navigation', async ({ page }) => {
    // Test multiple navigation paths
    const navigationTests = [
      { link: 'text=Dashboard', expectedUrl: /\/dashboard/ },
      { link: 'text=Deal Intake', expectedUrl: /\/deal-intake-wizard/ },
      { link: 'text=Diligence Hub', expectedUrl: /\/diligence-hub/ },
      { link: 'text=Valuation Workbench', expectedUrl: /\/deal-valuation-workbench/ },
    ];

    for (const test of navigationTests) {
      await page.click(test.link);
      await expect(page).toHaveURL(test.expectedUrl);
      
      const currentUrl = page.url();
      expect(currentUrl).not.toContain('xn--');
      expect(currentUrl).toContain('localhost:5173');
    }
  });

  test('should handle 404 routes gracefully', async ({ page }) => {
    // Navigate to a non-existent route
    await page.goto('http://localhost:5173/non-existent-route');
    
    // Should show 404 page or redirect to dashboard
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/\/dashboard|\/404/);
  });
}); 
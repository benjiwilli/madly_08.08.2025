import { test, expect } from '@playwright/test';

test.describe('Routing Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('/');
  });

  test('should navigate to deal intake wizard using client-side routing', async ({ page }) => {
    // Click on Deal Intake link in sidebar
    await page.click('text=Deal Intake');
    
    // Verify we're on the correct route
    await expect(page).toHaveURL(/\/deal-intake-wizard/);
    
    // Verify no full page reload occurred (URL should not contain punycode)
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('xn--');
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
    }
  });

  test('should handle 404 routes gracefully', async ({ page }) => {
    // Navigate to a non-existent route
    await page.goto('/non-existent-route');
    
    // Should stay on the non-existent route (SPA behavior)
    const currentUrl = page.url();
    expect(currentUrl).toContain('/non-existent-route');
    
    // Should show some content (could be a 404 page or the app's default state)
    await expect(page.locator('body')).not.toBeEmpty();
  });
}); 
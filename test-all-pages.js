import { chromium } from 'playwright';

// All the routes from Routes.jsx
const routes = [
  { path: '/', name: 'Dashboard (redirect)' },
  { path: '/dashboard', name: 'Dashboard' },
  { path: '/deal-intake-wizard', name: 'Deal Intake Wizard' },
  { path: '/deal-valuation-workbench', name: 'Deal Valuation Workbench' },
  { path: '/deal-comparison-analysis', name: 'Deal Comparison Analysis' },
  { path: '/diligence-hub', name: 'Diligence Hub' },
  { path: '/ic-pack', name: 'IC Pack' },
  { path: '/financial-model-builder', name: 'Financial Model Builder' },
  { path: '/integration-milestone-tracker', name: 'Integration Milestone Tracker' },
  { path: '/reporting-analytics-hub', name: 'Reporting Analytics Hub' },
  { path: '/pipeline-sourcing-hub', name: 'Pipeline Sourcing Hub' },
  { path: '/exit-readiness-pack', name: 'Exit Readiness Pack' },
  { path: '/portfolio-operations-hub', name: 'Portfolio Operations Hub' },
  { path: '/fund-administration', name: 'Fund Administration' },
  { path: '/investor-relations', name: 'Investor Relations' },
  { path: '/market-intelligence', name: 'Market Intelligence' },
  { path: '/risk-management', name: 'Risk Management' },
  { path: '/fund-formation', name: 'Fund Formation' },
  { path: '/data-room-automation', name: 'Data Room Automation' },
  { path: '/scenario-planning', name: 'Scenario Planning' },
  { path: '/service-provider-management', name: 'Service Provider Management' },
  { path: '/enhanced-features-hub', name: 'Enhanced Features Hub' },
  { path: '/styleguide', name: 'Styleguide' },
  { path: '/audit-trail-version-control', name: 'Audit Trail Version Control' },
  { path: '/settings', name: 'Settings' },
  { path: '/profile', name: 'Profile' },
  { path: '/help', name: 'Help' },
  { path: '/tasks', name: 'Tasks' },
  { path: '/workflow-designer', name: 'Workflow Designer' },
  { path: '/ai-test', name: 'AI Test Panel' },
  { path: '/mobile/pwa-controls', name: 'PWA Controls' },
  { path: '/mobile/touch-demo', name: 'Mobile Touch Demo' },
  { path: '/mobile/data-table', name: 'Mobile Data Table' }
];

async function testAllPages() {
  const browser = await chromium.launch({ 
    headless: false, // Set to true for headless mode
    slowMo: 1000 // Slow down for better visibility
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  
  const page = await context.newPage();
  
  console.log('🚀 Starting comprehensive page testing for Mad Lab Platform...\n');
  
  const results = [];
  const baseUrl = 'http://localhost:4173';
  
  for (const route of routes) {
    try {
      console.log(`📄 Testing: ${route.name} (${route.path})`);
      
      // Navigate to the page
      await page.goto(`${baseUrl}${route.path}`, { 
        waitUntil: 'networkidle',
        timeout: 30000 
      });
      
      // Wait for the main content to load
      await page.waitForSelector('#main-content', { timeout: 10000 });
      
      // Check if the page has content
      const content = await page.locator('#main-content').textContent();
      const hasContent = content && content.trim().length > 0;
      
      // Check for common error indicators
      const errorSelectors = [
        'text=Error',
        'text=404',
        'text=Not Found',
        'text=Something went wrong',
        'text=Failed to load'
      ];
      
      let hasErrors = false;
      for (const errorSelector of errorSelectors) {
        try {
          const errorElement = await page.locator(errorSelector).first();
          if (await errorElement.isVisible()) {
            hasErrors = true;
            break;
          }
        } catch (e) {
          // Error selector not found, which is good
        }
      }
      
      // Check if the page title is meaningful
      const title = await page.title();
      const hasTitle = title && title !== 'Mad Lab Platform' && title.length > 0;
      
      // Check for loading states that might indicate issues
      const loadingSelectors = [
        'text=Loading...',
        'text=Loading application...',
        '[class*="loading"]',
        '[class*="spinner"]'
      ];
      
      let isStuckLoading = false;
      for (const loadingSelector of loadingSelectors) {
        try {
          const loadingElement = await page.locator(loadingSelector).first();
          if (await loadingElement.isVisible()) {
            // Wait a bit more to see if it resolves
            await page.waitForTimeout(2000);
            if (await loadingElement.isVisible()) {
              isStuckLoading = true;
              break;
            }
          }
        } catch (e) {
          // Loading selector not found, which is good
        }
      }
      
      // Take a screenshot for visual verification
      const screenshotPath = `./test-results/${route.path.replace(/\//g, '-').substring(1)}.png`;
      await page.screenshot({ 
        path: screenshotPath,
        fullPage: true 
      });
      
      const status = hasContent && !hasErrors && !isStuckLoading ? '✅ PASS' : '❌ FAIL';
      const result = {
        route: route.path,
        name: route.name,
        status,
        hasContent,
        hasErrors,
        isStuckLoading,
        hasTitle,
        title,
        screenshot: screenshotPath
      };
      
      results.push(result);
      
      console.log(`   ${status} - ${route.name}`);
      if (result.status === '❌ FAIL') {
        console.log(`      Issues: ${!hasContent ? 'No content' : ''} ${hasErrors ? 'Has errors' : ''} ${isStuckLoading ? 'Stuck loading' : ''}`);
      }
      
      // Small delay between tests
      await page.waitForTimeout(500);
      
    } catch (error) {
      console.log(`   ❌ ERROR - ${route.name}: ${error.message}`);
      results.push({
        route: route.path,
        name: route.name,
        status: '❌ ERROR',
        error: error.message
      });
    }
  }
  
  // Generate summary report
  console.log('\n📊 TEST SUMMARY');
  console.log('='.repeat(50));
  
  const passed = results.filter(r => r.status === '✅ PASS').length;
  const failed = results.filter(r => r.status === '❌ FAIL').length;
  const errors = results.filter(r => r.status === '❌ ERROR').length;
  
  console.log(`Total Pages Tested: ${results.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`💥 Errors: ${errors}`);
  console.log(`Success Rate: ${((passed / results.length) * 100).toFixed(1)}%`);
  
  if (failed > 0 || errors > 0) {
    console.log('\n❌ FAILED PAGES:');
    results.filter(r => r.status !== '✅ PASS').forEach(result => {
      console.log(`   - ${result.name} (${result.route})`);
      if (result.error) {
        console.log(`     Error: ${result.error}`);
      }
    });
  }
  
  console.log('\n📸 Screenshots saved to ./test-results/');
  console.log('🎯 All tests completed!');
  
  await browser.close();
  
  return results;
}

// Run the test
testAllPages().catch(console.error);

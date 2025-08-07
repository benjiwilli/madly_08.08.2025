import { chromium } from 'playwright';

// Focus on the failing pages
const failingRoutes = [
  { path: '/', name: 'Dashboard (redirect)' },
  { path: '/dashboard', name: 'Dashboard' },
  { path: '/deal-intake-wizard', name: 'Deal Intake Wizard' },
  { path: '/deal-valuation-workbench', name: 'Deal Valuation Workbench' },
  { path: '/financial-model-builder', name: 'Financial Model Builder' },
  { path: '/settings', name: 'Settings' },
  { path: '/tasks', name: 'Tasks' },
  { path: '/workflow-designer', name: 'Workflow Designer' }
];

async function testErrorDetails() {
  const browser = await chromium.launch({ 
    headless: false,
    slowMo: 1000
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  
  const page = await context.newPage();
  
  console.log('🔍 Analyzing failing pages for detailed error information...\n');
  
  const results = [];
  const baseUrl = 'http://localhost:4173';
  
  for (const route of failingRoutes) {
    try {
      console.log(`📄 Analyzing: ${route.name} (${route.path})`);
      
      // Navigate to the page
      await page.goto(`${baseUrl}${route.path}`, { 
        waitUntil: 'domcontentloaded',
        timeout: 30000 
      });
      
      // Wait for content to load
      await page.waitForTimeout(3000);
      
      // Capture console errors
      const consoleErrors = [];
      page.on('console', msg => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      
      // Capture page errors
      const pageErrors = [];
      page.on('pageerror', error => {
        pageErrors.push(error.message);
      });
      
      // Check for specific error messages on the page
      const errorTexts = await page.locator('body').textContent();
      
      // Look for common error patterns
      const errorPatterns = [
        'Error',
        '404',
        'Not Found',
        'Something went wrong',
        'Failed to load',
        'Page not found',
        'Cannot read',
        'undefined',
        'null',
        'TypeError',
        'ReferenceError'
      ];
      
      const foundErrors = [];
      for (const pattern of errorPatterns) {
        if (errorTexts && errorTexts.includes(pattern)) {
          foundErrors.push(pattern);
        }
      }
      
      // Check if there are any React error boundaries triggered
      const reactErrors = await page.locator('[data-testid="error-boundary"], .error-boundary, [class*="error"]').count();
      
      // Check for loading states
      const loadingStates = await page.locator('[class*="loading"], [class*="spinner"], [class*="skeleton"]').count();
      
      // Take a screenshot
      const screenshotPath = `./test-results/error-${route.path.replace(/\//g, '-').substring(1)}.png`;
      await page.screenshot({ 
        path: screenshotPath,
        fullPage: true 
      });
      
      // Get the page title
      const title = await page.title();
      
      // Check if there's any content at all
      const bodyContent = await page.locator('body').textContent();
      const hasAnyContent = bodyContent && bodyContent.trim().length > 0;
      
      const result = {
        route: route.path,
        name: route.name,
        title,
        hasAnyContent,
        contentLength: bodyContent ? bodyContent.length : 0,
        foundErrors,
        reactErrors,
        loadingStates,
        consoleErrors: consoleErrors.slice(0, 5), // Limit to first 5
        pageErrors: pageErrors.slice(0, 5), // Limit to first 5
        screenshot: screenshotPath
      };
      
      results.push(result);
      
      console.log(`   Title: ${title}`);
      console.log(`   Content Length: ${result.contentLength}`);
      console.log(`   Found Errors: ${foundErrors.join(', ') || 'None'}`);
      console.log(`   React Errors: ${reactErrors}`);
      console.log(`   Loading States: ${loadingStates}`);
      console.log(`   Console Errors: ${consoleErrors.length}`);
      console.log(`   Page Errors: ${pageErrors.length}`);
      console.log('');
      
      // Wait between tests
      await page.waitForTimeout(1000);
      
    } catch (error) {
      console.log(`   ❌ ERROR - ${route.name}: ${error.message}`);
      results.push({
        route: route.path,
        name: route.name,
        error: error.message
      });
    }
  }
  
  // Generate detailed report
  console.log('\n📊 DETAILED ERROR ANALYSIS');
  console.log('='.repeat(50));
  
  results.forEach(result => {
    console.log(`\n🔍 ${result.name} (${result.route})`);
    console.log(`   Title: ${result.title || 'No title'}`);
    console.log(`   Content: ${result.hasAnyContent ? 'Yes' : 'No'} (${result.contentLength} chars)`);
    console.log(`   Found Errors: ${result.foundErrors.join(', ') || 'None'}`);
    console.log(`   React Errors: ${result.reactErrors}`);
    console.log(`   Loading States: ${result.loadingStates}`);
    if (result.consoleErrors.length > 0) {
      console.log(`   Console Errors:`);
      result.consoleErrors.forEach(err => console.log(`     - ${err}`));
    }
    if (result.pageErrors.length > 0) {
      console.log(`   Page Errors:`);
      result.pageErrors.forEach(err => console.log(`     - ${err}`));
    }
  });
  
  console.log('\n📸 Error screenshots saved to ./test-results/');
  console.log('🎯 Error analysis completed!');
  
  await browser.close();
  
  return results;
}

// Run the test
testErrorDetails().catch(console.error);

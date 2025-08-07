import { chromium } from 'playwright';

async function quickStatusCheck() {
  console.log('🔍 Quick Status Check - Mad Lab Platform\n');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const baseUrl = 'http://localhost:4173';
  
  // Test a few key pages quickly
  const keyPages = [
    { path: '/dashboard', name: 'Dashboard' },
    { path: '/deal-intake-wizard', name: 'Deal Intake Wizard' },
    { path: '/deal-comparison-analysis', name: 'Deal Comparison Analysis' },
    { path: '/diligence-hub', name: 'Diligence Hub' },
    { path: '/exit-readiness-pack', name: 'Exit Readiness Pack' }
  ];
  
  const results = [];
  
  for (const route of keyPages) {
    try {
      await page.goto(`${baseUrl}${route.path}`, { 
        waitUntil: 'domcontentloaded',
        timeout: 10000 
      });
      
      await page.waitForTimeout(1000);
      
      const content = await page.locator('body').textContent();
      const hasContent = content && content.trim().length > 0;
      const hasErrors = content && (
        content.includes('Error') || 
        content.includes('404') || 
        content.includes('Something went wrong')
      );
      
      const status = hasContent && !hasErrors ? '✅ WORKING' : '❌ ISSUES';
      
      console.log(`${status} - ${route.name}`);
      
      results.push({
        name: route.name,
        status: hasContent && !hasErrors ? 'working' : 'issues',
        hasErrors
      });
      
    } catch (error) {
      console.log(`❌ ERROR - ${route.name}: ${error.message}`);
      results.push({
        name: route.name,
        status: 'error',
        error: error.message
      });
    }
  }
  
  const working = results.filter(r => r.status === 'working').length;
  const total = results.length;
  
  console.log(`\n📊 Quick Status: ${working}/${total} key pages working (${((working/total)*100).toFixed(1)}%)`);
  
  if (working === total) {
    console.log('🎉 All key pages are working properly!');
  } else {
    console.log('⚠️ Some pages need attention. Check the comprehensive test report for details.');
  }
  
  await browser.close();
}

// Run the quick check
quickStatusCheck().catch(console.error);

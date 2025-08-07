import { chromium } from 'playwright';

// Focus on the working pages to ensure they're functioning properly
const workingRoutes = [
  { path: '/deal-comparison-analysis', name: 'Deal Comparison Analysis' },
  { path: '/diligence-hub', name: 'Diligence Hub' },
  { path: '/ic-pack', name: 'IC Pack' },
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
  { path: '/profile', name: 'Profile' },
  { path: '/help', name: 'Help' },
  { path: '/ai-test', name: 'AI Test Panel' },
  { path: '/mobile/pwa-controls', name: 'PWA Controls' },
  { path: '/mobile/touch-demo', name: 'Mobile Touch Demo' },
  { path: '/mobile/data-table', name: 'Mobile Data Table' }
];

async function testWorkingPages() {
  const browser = await chromium.launch({ 
    headless: false,
    slowMo: 500
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  
  const page = await context.newPage();
  
  console.log('✅ Verifying working pages functionality...\n');
  
  const results = [];
  const baseUrl = 'http://localhost:4173';
  
  for (const route of workingRoutes) {
    try {
      console.log(`📄 Verifying: ${route.name} (${route.path})`);
      
      // Navigate to the page
      await page.goto(`${baseUrl}${route.path}`, { 
        waitUntil: 'domcontentloaded',
        timeout: 30000 
      });
      
      // Wait for content to load
      await page.waitForTimeout(2000);
      
      // Check for content
      const contentSelectors = [
        '#main-content',
        '.app-main-inner',
        'main',
        '[role="main"]',
        '.container'
      ];
      
      let hasContent = false;
      let contentText = '';
      
      for (const selector of contentSelectors) {
        try {
          const element = await page.locator(selector).first();
          if (await element.isVisible()) {
            contentText = await element.textContent();
            if (contentText && contentText.trim().length > 0) {
              hasContent = true;
              break;
            }
          }
        } catch (e) {
          // Continue to next selector
        }
      }
      
      // Check for interactive elements
      const buttons = await page.locator('button').count();
      const links = await page.locator('a').count();
      const inputs = await page.locator('input, select, textarea').count();
      const forms = await page.locator('form').count();
      
      // Check for visual elements
      const images = await page.locator('img').count();
      const icons = await page.locator('svg, [class*="icon"]').count();
      const charts = await page.locator('[class*="chart"], [class*="graph"], canvas').count();
      
      // Check for data tables
      const tables = await page.locator('table, [class*="table"]').count();
      
      // Check for navigation elements
      const navElements = await page.locator('nav, [role="navigation"]').count();
      
      // Get page title
      const title = await page.title();
      
      // Check for any error messages
      const errorTexts = await page.locator('body').textContent();
      const hasErrors = errorTexts && (
        errorTexts.includes('Error') || 
        errorTexts.includes('404') || 
        errorTexts.includes('Something went wrong')
      );
      
      // Take a screenshot
      const screenshotPath = `./test-results/working-${route.path.replace(/\//g, '-').substring(1)}.png`;
      await page.screenshot({ 
        path: screenshotPath,
        fullPage: true 
      });
      
      const result = {
        route: route.path,
        name: route.name,
        title,
        hasContent,
        contentLength: contentText.length,
        hasErrors,
        interactiveElements: {
          buttons,
          links,
          inputs,
          forms
        },
        visualElements: {
          images,
          icons,
          charts
        },
        dataElements: {
          tables
        },
        navigationElements: navElements,
        screenshot: screenshotPath
      };
      
      results.push(result);
      
      const status = hasContent && !hasErrors ? '✅ GOOD' : '⚠️ ISSUES';
      console.log(`   ${status} - ${route.name}`);
      console.log(`      Content: ${contentText.length} chars`);
      console.log(`      Interactive: ${buttons} buttons, ${links} links, ${inputs} inputs`);
      console.log(`      Visual: ${images} images, ${icons} icons, ${charts} charts`);
      console.log(`      Data: ${tables} tables`);
      console.log(`      Navigation: ${navElements} nav elements`);
      console.log('');
      
      // Wait between tests
      await page.waitForTimeout(500);
      
    } catch (error) {
      console.log(`   ❌ ERROR - ${route.name}: ${error.message}`);
      results.push({
        route: route.path,
        name: route.name,
        error: error.message
      });
    }
  }
  
  // Generate summary report
  console.log('\n📊 WORKING PAGES VERIFICATION SUMMARY');
  console.log('='.repeat(50));
  
  const goodPages = results.filter(r => r.hasContent && !r.hasErrors).length;
  const totalPages = results.length;
  
  console.log(`Total Working Pages Tested: ${totalPages}`);
  console.log(`✅ Good Functionality: ${goodPages}`);
  console.log(`⚠️ Issues Found: ${totalPages - goodPages}`);
  console.log(`Success Rate: ${((goodPages / totalPages) * 100).toFixed(1)}%`);
  
  // Show pages with issues
  const pagesWithIssues = results.filter(r => !r.hasContent || r.hasErrors);
  if (pagesWithIssues.length > 0) {
    console.log('\n⚠️ PAGES WITH ISSUES:');
    pagesWithIssues.forEach(result => {
      console.log(`   - ${result.name} (${result.route})`);
      if (result.error) {
        console.log(`     Error: ${result.error}`);
      }
    });
  }
  
  // Show best performing pages
  const bestPages = results
    .filter(r => r.hasContent && !r.hasErrors)
    .sort((a, b) => b.contentLength - a.contentLength)
    .slice(0, 5);
  
  console.log('\n🏆 TOP 5 MOST CONTENT-RICH PAGES:');
  bestPages.forEach((result, index) => {
    console.log(`   ${index + 1}. ${result.name} - ${result.contentLength} chars`);
  });
  
  console.log('\n📸 Working page screenshots saved to ./test-results/');
  console.log('🎯 Working pages verification completed!');
  
  await browser.close();
  
  return results;
}

// Run the test
testWorkingPages().catch(console.error);

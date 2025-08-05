#!/usr/bin/env node

import http from 'http';

const baseUrl = 'http://localhost:4013';

// Key pages with expected status codes
const testCases = [
  { path: '/', name: 'Homepage' },
  { path: '/dashboard', name: 'Dashboard' },
  { path: '/deal-intake-wizard', name: 'Deal Intake Wizard' },
  { path: '/deal-valuation-workbench', name: 'Deal Valuation Workbench' },
  { path: '/deal-comparison-analysis', name: 'Deal Comparison Analysis' },
  { path: '/financial-model-builder', name: 'Financial Model Builder' },
  { path: '/integration-milestone-tracker', name: 'Integration Milestone Tracker' },
  { path: '/reporting-analytics-hub', name: 'Reporting Analytics Hub' },
  { path: '/audit-trail-version-control', name: 'Audit Trail Version Control' },
  { path: '/workflow-designer', name: 'Workflow Designer' },
  { path: '/tasks', name: 'Tasks' },
  { path: '/settings', name: 'Settings' },
  { path: '/styleguide', name: 'Style Guide' }
];

async function testPage(testCase) {
  return new Promise((resolve) => {
    const url = `${baseUrl}${testCase.path}`;
    const startTime = Date.now();
    
    http.get(url, (res) => {
      const duration = Date.now() - startTime;
      const status = res.statusCode;
      const isSuccess = status >= 200 && status < 400;
      
      // Collect some response data
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ 
          ...testCase, 
          status, 
          isSuccess, 
          duration,
          hasContent: data.length > 100,
          hasReactRoot: data.includes('id="root"'),
          hasTitle: data.includes('<title>')
        });
      });
    }).on('error', (err) => {
      resolve({ 
        ...testCase, 
        status: 'ERROR', 
        isSuccess: false, 
        error: err.message,
        duration: Date.now() - startTime
      });
    });
  });
}

async function runE2ETests() {
  console.log('🧪 CPP DealLab E2E Testing on Localhost\n');
  console.log('Testing server at:', baseUrl);
  console.log('Testing', testCases.length, 'key pages...\n');
  
  const results = [];
  let totalDuration = 0;
  
  for (const testCase of testCases) {
    const result = await testPage(testCase);
    results.push(result);
    totalDuration += result.duration || 0;
    
    const statusIcon = result.isSuccess ? '✅' : '❌';
    const duration = result.duration ? `${result.duration}ms` : 'N/A';
    
    console.log(`${statusIcon} ${result.name.padEnd(35)} ${result.status.toString().padEnd(8)} ${duration}`);
    
    if (result.error) {
      console.log(`   ⚠️  Error: ${result.error}`);
    }
  }
  
  // Summary
  console.log('\n📊 Test Summary:');
  const successful = results.filter(r => r.isSuccess).length;
  const total = results.length;
  const avgDuration = Math.round(totalDuration / total);
  
  console.log(`✅ Successful: ${successful}/${total}`);
  console.log(`❌ Failed: ${total - successful}/${total}`);
  console.log(`⏱️  Average response time: ${avgDuration}ms`);
  console.log(`🕐 Total test duration: ${totalDuration}ms`);
  
  // Quality checks
  const withContent = results.filter(r => r.hasContent).length;
  const withReactRoot = results.filter(r => r.hasReactRoot).length;
  const withTitle = results.filter(r => r.hasTitle).length;
  
  console.log('\n🔍 Quality Checks:');
  console.log(`📄 Pages with content: ${withContent}/${total}`);
  console.log(`⚛️  Pages with React root: ${withReactRoot}/${total}`);
  console.log(`📋 Pages with title tags: ${withTitle}/${total}`);
  
  if (successful === total) {
    console.log('\n🎉 All tests passed! Platform is running properly.');
    if (avgDuration < 500) {
      console.log('⚡ Response times are excellent!');
    } else if (avgDuration < 1000) {
      console.log('👍 Response times are good.');
    } else {
      console.log('⚠️  Response times are slow - consider optimization.');
    }
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.');
    return false;
  }
  
  return true;
}

// Run tests
runE2ETests().catch(console.error);

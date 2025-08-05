#!/usr/bin/env node

import http from 'http';

const pages = [
  '/',
  '/dashboard',
  '/deal-intake-wizard',
  '/deal-valuation-workbench',
  '/deal-comparison-analysis',
  '/financial-model-builder',
  '/integration-milestone-tracker',
  '/reporting-analytics-hub',
  '/audit-trail-version-control',
  '/workflow-designer',
  '/tasks',
  '/settings',
  '/styleguide'
];

const baseUrl = 'http://localhost:4013';

async function testPage(path) {
  return new Promise((resolve) => {
    const url = `${baseUrl}${path}`;
    http.get(url, (res) => {
      const status = res.statusCode;
      const isSuccess = status >= 200 && status < 400;
      resolve({ path, status, isSuccess });
    }).on('error', (err) => {
      resolve({ path, status: 'ERROR', isSuccess: false, error: err.message });
    });
  });
}

async function testAllPages() {
  console.log('🧪 Testing CPP DealLab Platform Pages...\n');
  
  const results = [];
  
  for (const page of pages) {
    const result = await testPage(page);
    results.push(result);
    
    const status = result.isSuccess ? '✅' : '❌';
    console.log(`${status} ${page} - ${result.status}`);
  }
  
  console.log('\n📊 Test Summary:');
  const successful = results.filter(r => r.isSuccess).length;
  const total = results.length;
  console.log(`✅ Successful: ${successful}/${total}`);
  console.log(`❌ Failed: ${total - successful}/${total}`);
  
  if (successful === total) {
    console.log('\n🎉 All pages are accessible! Platform is running properly.');
  } else {
    console.log('\n⚠️  Some pages failed to load. Check the console for errors.');
  }
}

testAllPages().catch(console.error); 
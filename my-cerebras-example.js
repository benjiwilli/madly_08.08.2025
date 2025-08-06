#!/usr/bin/env node

/**
 * Example: How to use Cerebras AI in your own scripts
 * Run this with: node my-cerebras-example.js
 */

import cerebrasService from './src/services/cerebrasService.js';

async function myCerebrasExample() {
  console.log('🧠 Using Cerebras AI in your project...\n');

  // 1. Initialize the service
  await cerebrasService.initialize();
  
  // 2. Basic chat completion
  console.log('1️⃣ Basic Chat Example:');
  const chatResponse = await cerebrasService.chatCompletion([
    { role: 'user', content: 'Explain quantum computing in simple terms' }
  ]);
  console.log('Response:', chatResponse.choices[0].message.content.substring(0, 200) + '...\n');

  // 3. Deal analysis
  console.log('2️⃣ Deal Analysis Example:');
  const dealData = {
    companyName: 'MyStartup Inc.',
    industry: 'FinTech',
    revenue: 2000000,
    growthRate: 0.4,
    stage: 'Seed'
  };
  
  const dealInsights = await cerebrasService.generateDealInsights(dealData, {
    market: 'Global',
    sector: 'Financial Technology'
  });
  
  if (dealInsights.success) {
    console.log('Deal Analysis:', dealInsights.insights.substring(0, 300) + '...\n');
  }

  // 4. Code assistance
  console.log('3️⃣ Code Assistance Example:');
  const codeContext = `
function processUserData(userData) {
  // This function needs improvement
  return userData.name + ' ' + userData.email;
}
`;
  
  const codeAssistance = await cerebrasService.generateCodeAssistance(
    codeContext, 
    'Improve this function with proper validation, error handling, and TypeScript types',
    'typescript'
  );
  
  if (codeAssistance.success) {
    console.log('Code Assistance:', codeAssistance.assistance.substring(0, 300) + '...\n');
  }

  // 5. Financial analysis
  console.log('4️⃣ Financial Analysis Example:');
  const financialData = {
    revenue: 5000000,
    expenses: 3500000,
    profitMargin: 0.3,
    cashFlow: 1200000,
    debt: 2000000
  };
  
  const financialAnalysis = await cerebrasService.generateFinancialAnalysis(financialData, 'comprehensive');
  
  if (financialAnalysis.success) {
    console.log('Financial Analysis:', financialAnalysis.analysis.substring(0, 300) + '...\n');
  }

  console.log('✅ All examples completed!');
}

// Run the example
myCerebrasExample().catch(console.error); 
#!/usr/bin/env node

/**
 * Cerebras API Test Script
 * Tests the Cerebras AI service integration
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Import the Cerebras service
const cerebrasServicePath = join(__dirname, '..', 'src', 'services', 'cerebrasService.js');
let cerebrasService;

try {
  // Set up environment variables first
  const envPath = join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split('=');
      if (key && !key.startsWith('#')) {
        process.env[key.trim()] = valueParts.join('=').trim();
      }
    });
  }
  
  const module = await import(cerebrasServicePath);
  cerebrasService = module.default;
} catch (error) {
  console.error('❌ Failed to import Cerebras service:', error.message);
  process.exit(1);
}

async function testCerebrasAPI() {
  console.log('🧪 Testing Cerebras AI API Integration...\n');

  // Test 1: Check environment variables
  console.log('1️⃣ Checking environment variables...');
  const apiKey = process.env.CEREBRAS_API_KEY;
  const baseUrl = process.env.CEREBRAS_BASE_URL || 'https://api.cerebras.ai/v1';
  const defaultModel = process.env.CEREBRAS_DEFAULT_MODEL || 'cerebras/cerebras-2.1';

  if (!apiKey || apiKey === 'your_cerebras_api_key_here') {
    console.log('⚠️  CEREBRAS_API_KEY not configured');
    console.log('   Set your API key in the environment or .env file');
    console.log('   Get your key from: https://console.cerebras.ai/\n');
  } else {
    console.log('✅ CEREBRAS_API_KEY configured');
  }

  console.log(`✅ Base URL: ${baseUrl}`);
  console.log(`✅ Default Model: ${defaultModel}\n`);

  // Test 2: Initialize service
  console.log('2️⃣ Initializing Cerebras service...');
  try {
    const initialized = await cerebrasService.initialize();
    if (initialized) {
      console.log('✅ Cerebras service initialized successfully');
    } else {
      console.log('⚠️  Cerebras service running in offline mode');
    }
  } catch (error) {
    console.error('❌ Failed to initialize Cerebras service:', error.message);
  }
  console.log('');

  // Test 3: Get service status
  console.log('3️⃣ Service status:');
  const status = cerebrasService.getStatus();
  console.log(JSON.stringify(status, null, 2));
  console.log('');

  // Test 4: Test API connection
  console.log('4️⃣ Testing API connection...');
  try {
    const testResult = await cerebrasService.testConnection();
    if (testResult.success) {
      console.log('✅ API connection successful');
      console.log(`   Available models: ${testResult.models?.length || 0}`);
      if (testResult.models && testResult.models.length > 0) {
        console.log('   Sample models:');
        testResult.models.slice(0, 3).forEach(model => {
          console.log(`   - ${model.id}`);
        });
      }
    } else {
      console.log('❌ API connection failed:', testResult.error);
    }
  } catch (error) {
    console.error('❌ API connection test error:', error.message);
  }
  console.log('');

  // Test 5: Test chat completion
  console.log('5️⃣ Testing chat completion...');
  const testMessages = [
    {
      role: 'system',
      content: 'You are a helpful assistant.'
    },
    {
      role: 'user',
      content: 'Hello! Please respond with a brief greeting and confirm you are working.'
    }
  ];

  try {
    const response = await cerebrasService.chatCompletion(testMessages, {
      max_tokens: 100,
      temperature: 0.7
    });

    if (response.choices && response.choices[0]) {
      console.log('✅ Chat completion successful');
      console.log(`   Model: ${response.model}`);
      console.log(`   Response: ${response.choices[0].message.content}`);
      if (response.usage) {
        console.log(`   Usage: ${response.usage.total_tokens} tokens`);
      }
    } else {
      console.log('❌ Unexpected response format:', response);
    }
  } catch (error) {
    console.error('❌ Chat completion failed:', error.message);
  }
  console.log('');

  // Test 6: Test deal insights generation
  console.log('6️⃣ Testing deal insights generation...');
  const sampleDealData = {
    companyName: 'TechStart Inc.',
    industry: 'SaaS',
    revenue: 5000000,
    growthRate: 0.25,
    stage: 'Series A'
  };

  try {
    const insights = await cerebrasService.generateDealInsights(sampleDealData, {
      market: 'North America',
      sector: 'Technology'
    });

    if (insights.success) {
      console.log('✅ Deal insights generated successfully');
      console.log(`   Model: ${insights.model}`);
      console.log(`   Insights: ${insights.insights.substring(0, 200)}...`);
    } else {
      console.log('❌ Deal insights generation failed:', insights.error);
    }
  } catch (error) {
    console.error('❌ Deal insights test error:', error.message);
  }
  console.log('');

  // Test 7: Test financial analysis
  console.log('7️⃣ Testing financial analysis...');
  const sampleFinancialData = {
    revenue: 10000000,
    expenses: 7000000,
    profitMargin: 0.3,
    cashFlow: 2500000,
    debt: 5000000
  };

  try {
    const analysis = await cerebrasService.generateFinancialAnalysis(sampleFinancialData, 'comprehensive');

    if (analysis.success) {
      console.log('✅ Financial analysis generated successfully');
      console.log(`   Model: ${analysis.model}`);
      console.log(`   Analysis: ${analysis.analysis.substring(0, 200)}...`);
    } else {
      console.log('❌ Financial analysis failed:', analysis.error);
    }
  } catch (error) {
    console.error('❌ Financial analysis test error:', error.message);
  }
  console.log('');

  // Test 8: Test code assistance
  console.log('8️⃣ Testing code assistance...');
  const sampleCodeContext = `
function calculateRevenue(price, quantity) {
  return price * quantity;
}

// Need to add error handling and validation
`;
  const codingTask = 'Add proper error handling, input validation, and improve the function with best practices';

  try {
    const assistance = await cerebrasService.generateCodeAssistance(sampleCodeContext, codingTask, 'javascript');

    if (assistance.success) {
      console.log('✅ Code assistance generated successfully');
      console.log(`   Model: ${assistance.model}`);
      console.log(`   Assistance: ${assistance.assistance.substring(0, 200)}...`);
    } else {
      console.log('❌ Code assistance failed:', assistance.error);
    }
  } catch (error) {
    console.error('❌ Code assistance test error:', error.message);
  }
  console.log('');

  // Summary
  console.log('📊 Test Summary:');
  console.log(`   Service Status: ${status.initialized ? '✅ Online' : '⚠️  Offline'}`);
  console.log(`   API Key: ${status.apiKeyConfigured ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   Cache Size: ${status.cacheSize}`);
  console.log(`   Rate Limit Remaining: ${status.rateLimitRemaining}`);

  if (!status.apiKeyConfigured) {
    console.log('\n🔧 To complete setup:');
    console.log('   1. Get your API key from https://console.cerebras.ai/');
    console.log('   2. Set CEREBRAS_API_KEY in your environment or .env file');
    console.log('   3. Run this test again');
  }

  console.log('\n✅ Cerebras API test completed!');
}

// Run the test
testCerebrasAPI().catch(error => {
  console.error('❌ Test failed with error:', error);
  process.exit(1);
}); 
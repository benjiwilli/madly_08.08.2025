#!/usr/bin/env node

/**
 * OpenRouter API Test Script
 * Tests the OpenRouter integration and API connectivity
 */

import { config } from 'dotenv';
import fetch from 'node-fetch';

// Load environment variables
config();

const OPENROUTER_API_KEY = process.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';

console.log('🧪 Testing OpenRouter API Integration...\n');

if (!OPENROUTER_API_KEY) {
  console.error('❌ VITE_OPENROUTER_API_KEY not found in environment variables');
  console.log('Please add your OpenRouter API key to your .env file:');
  console.log('VITE_OPENROUTER_API_KEY=your-api-key-here');
  process.exit(1);
}

console.log('✅ API Key found');
console.log(`🔗 Base URL: ${OPENROUTER_BASE_URL}\n`);

async function testConnection() {
  console.log('1️⃣ Testing API connection...');
  
  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/models`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'CPP DealLab Test'
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ API connection successful');
      console.log(`📊 Available models: ${data.data?.length || 0}`);
      
      // Show some available models
      if (data.data && data.data.length > 0) {
        console.log('\n📋 Sample available models:');
        data.data.slice(0, 5).forEach(model => {
          console.log(`   - ${model.id} (${model.pricing?.prompt || 'N/A'} per 1M tokens)`);
        });
      }
      
      return true;
    } else {
      console.error(`❌ API connection failed: ${response.status} ${response.statusText}`);
      return false;
    }
  } catch (error) {
    console.error('❌ API connection error:', error.message);
    return false;
  }
}

async function testChatCompletion() {
  console.log('\n2️⃣ Testing chat completion...');
  
  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'CPP DealLab Test'
      },
      body: JSON.stringify({
        model: 'openrouter/horizon-beta',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant for CPP DealLab, a private equity deal management platform.'
          },
          {
            role: 'user',
            content: 'Hello! Can you help me with deal analysis?'
          }
        ],
        temperature: 0.7,
        max_tokens: 100
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Chat completion successful');
      console.log(`🤖 Response: "${data.choices?.[0]?.message?.content?.trim()}"`);
      console.log(`💰 Usage: ${data.usage?.prompt_tokens || 0} prompt + ${data.usage?.completion_tokens || 0} completion tokens`);
      return true;
    } else {
      const errorData = await response.text();
      console.error(`❌ Chat completion failed: ${response.status} ${response.statusText}`);
      console.error(`Error details: ${errorData}`);
      return false;
    }
  } catch (error) {
    console.error('❌ Chat completion error:', error.message);
    return false;
  }
}

async function testDealAnalysis() {
  console.log('\n3️⃣ Testing deal analysis functionality...');
  
  try {
    const mockDealData = {
      company_name: 'TechCorp Inc.',
      deal_size_usd: 50000000,
      sector: 'technology',
      revenue_growth: 0.25,
      ebitda_margin: 0.18,
      market_position: 'challenger'
    };

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'CPP DealLab Test'
      },
      body: JSON.stringify({
        model: 'openrouter/horizon-beta',
        messages: [
          {
            role: 'system',
            content: 'You are an expert financial analyst specializing in private equity and M&A transactions. Analyze the provided deal data and generate brief insights.'
          },
          {
            role: 'user',
            content: `Analyze this deal data: ${JSON.stringify(mockDealData, null, 2)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 200
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Deal analysis successful');
      console.log(`📊 Analysis: "${data.choices?.[0]?.message?.content?.trim()}"`);
      return true;
    } else {
      console.error(`❌ Deal analysis failed: ${response.status} ${response.statusText}`);
      return false;
    }
  } catch (error) {
    console.error('❌ Deal analysis error:', error.message);
    return false;
  }
}

async function runTests() {
  const tests = [
    { name: 'API Connection', test: testConnection },
    { name: 'Chat Completion', test: testChatCompletion },
    { name: 'Deal Analysis', test: testDealAnalysis }
  ];

  let passed = 0;
  let total = tests.length;

  for (const { name, test } of tests) {
    try {
      const result = await test();
      if (result) passed++;
    } catch (error) {
      console.error(`❌ ${name} test failed:`, error.message);
    }
  }

  console.log('\n📊 Test Results:');
  console.log(`✅ Passed: ${passed}/${total}`);
  console.log(`❌ Failed: ${total - passed}/${total}`);

  if (passed === total) {
    console.log('\n🎉 All tests passed! OpenRouter integration is working correctly.');
    console.log('\n🚀 You can now use AI features in CPP DealLab:');
    console.log('   - Smart deal analysis');
    console.log('   - Financial pattern recognition');
    console.log('   - Workflow optimization');
    console.log('   - Contextual assistance');
  } else {
    console.log('\n⚠️ Some tests failed. Please check your configuration.');
    process.exit(1);
  }
}

// Run the tests
runTests().catch(error => {
  console.error('❌ Test runner error:', error);
  process.exit(1);
}); 
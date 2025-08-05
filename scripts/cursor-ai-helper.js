#!/usr/bin/env node

/**
 * Cursor AI Helper
 * Use OpenRouter AI directly from terminal for coding tasks
 */

import { config } from 'dotenv';
import fetch from 'node-fetch';
import readline from 'readline';

// Load environment variables
config();

const OPENROUTER_API_KEY = process.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';

if (!OPENROUTER_API_KEY) {
  console.error('❌ VITE_OPENROUTER_API_KEY not found in environment variables');
  process.exit(1);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function askAI(prompt) {
  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Cursor AI Helper'
      },
      body: JSON.stringify({
        model: 'openrouter/horizon-beta',
        messages: [
          {
            role: 'system',
            content: `You are an expert software developer helping with coding tasks in Cursor IDE. 
            Provide clear, concise, and actionable code solutions. 
            Focus on best practices, performance, and maintainability.
            When providing code, include helpful comments and explain your approach.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    });

    if (response.ok) {
      const data = await response.json();
      return data.choices?.[0]?.message?.content || 'No response';
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  } catch (error) {
    throw new Error(`AI request failed: ${error.message}`);
  }
}

function askQuestion() {
  rl.question('\n🤖 Ask me anything about coding (or type "quit" to exit): ', async (input) => {
    if (input.toLowerCase() === 'quit') {
      console.log('👋 Goodbye!');
      rl.close();
      return;
    }

    console.log('\n🔄 Thinking...');
    
    try {
      const response = await askAI(input);
      console.log('\n💡 AI Response:');
      console.log('─'.repeat(50));
      console.log(response);
      console.log('─'.repeat(50));
    } catch (error) {
      console.error('❌ Error:', error.message);
    }

    askQuestion();
  });
}

console.log('🚀 Cursor AI Helper - OpenRouter Integration');
console.log('Using model: openrouter/horizon-beta');
console.log('Type "quit" to exit\n');

askQuestion(); 
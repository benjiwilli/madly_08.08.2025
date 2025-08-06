/**
 * Cerebras API Configuration Example
 * 
 * Copy this file to cerebras-config.js and update with your actual API key
 * This file is gitignored to keep your API key secure
 */

// Cerebras API Configuration
export const cerebrasConfig = {
  // Get your API key from: https://console.cerebras.ai/
  apiKey: 'your_cerebras_api_key_here',
  
  // Base URL for the Cerebras API
  baseUrl: 'https://api.cerebras.ai/v1',
  
  // Default model to use
  defaultModel: 'gpt-oss-120b',
  
  // Optional: Custom headers
  headers: {
    'Content-Type': 'application/json'
  }
};

// Environment variables (alternative approach)
export const envVars = {
  CEREBRAS_API_KEY: 'your_cerebras_api_key_here',
  CEREBRAS_BASE_URL: 'https://api.cerebras.ai/v1',
  CEREBRAS_DEFAULT_MODEL: 'gpt-oss-120b'
};

// Usage instructions
export const setupInstructions = `
To use Cerebras API:

1. Get your API key from https://console.cerebras.ai/
2. Choose one of these setup methods:

Method 1 - Environment Variables:
   export CEREBRAS_API_KEY='your_actual_api_key'
   export CEREBRAS_BASE_URL='https://api.cerebras.ai/v1'
   export CEREBRAS_DEFAULT_MODEL='cerebras/cerebras-2.1'

Method 2 - Configuration File:
   cp cerebras-config.example.js cerebras-config.js
   # Edit cerebras-config.js with your actual API key

Method 3 - .env File:
   Create a .env file in the project root with:
   CEREBRAS_API_KEY=your_actual_api_key
   CEREBRAS_BASE_URL=https://api.cerebras.ai/v1
   CEREBRAS_DEFAULT_MODEL=cerebras/cerebras-2.1

3. Test the setup:
   npm run test:cerebras          # JavaScript test
   npm run test:cerebras:python   # Python test

4. Use in your code:
   import cerebrasService from './src/services/cerebrasService.js';
   const response = await cerebrasService.chatCompletion(messages);
`; 
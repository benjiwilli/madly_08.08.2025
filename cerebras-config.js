/**
 * Cerebras API Configuration
 * 
 * IMPORTANT: This file contains your actual API key.
 * Make sure this file is in your .gitignore to keep it secure.
 * 
 * Get your API key from: https://console.cerebras.ai/
 */

// Cerebras API Configuration
export const cerebrasConfig = {
  // Replace with your actual API key from Cerebras Console
  apiKey: 'csk-39fn6jptcm3xm348kyjeed82dpptftwfw4c2fjwm9hp923k9',
  
  // Base URL for the Cerebras API
  baseUrl: 'https://api.cerebras.ai/v1',
  
  // Default model to use
  defaultModel: 'gpt-oss-120b',
  
  // Optional: Custom headers
  headers: {
    'Content-Type': 'application/json'
  }
};

// Environment variables for use with dotenv
export const envVars = {
  CEREBRAS_API_KEY: 'csk-39fn6jptcm3xm348kyjeed82dpptftwfw4c2fjwm9hp923k9',
  CEREBRAS_BASE_URL: 'https://api.cerebras.ai/v1',
  CEREBRAS_DEFAULT_MODEL: 'gpt-oss-120b'
};

// Helper function to set environment variables
export function setupCerebrasEnv() {
  if (typeof process !== 'undefined' && process.env) {
    process.env.CEREBRAS_API_KEY = cerebrasConfig.apiKey;
    process.env.CEREBRAS_BASE_URL = cerebrasConfig.baseUrl;
    process.env.CEREBRAS_DEFAULT_MODEL = cerebrasConfig.defaultModel;
  }
}

// Auto-setup when imported
setupCerebrasEnv(); 
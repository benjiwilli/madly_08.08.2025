/**
 * Cerebras API Configuration
 * 
 * IMPORTANT: Do not store secrets in source control.
 * Use environment variables instead. This file only reads env vars.
 * 
 * Get your API key from: https://console.cerebras.ai/
 */

// Cerebras API Configuration (env-only)
export const cerebrasConfig = {
  apiKey: process.env.CEREBRAS_API_KEY,
  baseUrl: process.env.CEREBRAS_BASE_URL || 'https://api.cerebras.ai/v1',
  defaultModel: process.env.CEREBRAS_DEFAULT_MODEL || 'gpt-oss-120b',
  headers: { 'Content-Type': 'application/json' }
};

// Environment variables for use with dotenv
export const envVars = {
  CEREBRAS_API_KEY: process.env.CEREBRAS_API_KEY,
  CEREBRAS_BASE_URL: process.env.CEREBRAS_BASE_URL || 'https://api.cerebras.ai/v1',
  CEREBRAS_DEFAULT_MODEL: process.env.CEREBRAS_DEFAULT_MODEL || 'gpt-oss-120b'
};

// Helper function to set environment variables
export function setupCerebrasEnv() {
  if (typeof process !== 'undefined' && process.env) {
    if (cerebrasConfig.apiKey) process.env.CEREBRAS_API_KEY = cerebrasConfig.apiKey;
    process.env.CEREBRAS_BASE_URL = cerebrasConfig.baseUrl;
    process.env.CEREBRAS_DEFAULT_MODEL = cerebrasConfig.defaultModel;
  }
}

// Auto-setup when imported
setupCerebrasEnv(); 
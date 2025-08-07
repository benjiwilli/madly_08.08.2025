import { cleanup } from '@testing-library/react';
import { jest, afterEach, beforeEach } from '@jest/globals';

// Setup navigator polyfill for tests
if (!global.navigator) {
  global.navigator = {
    hardwareConcurrency: 4,
    userAgent: 'test'
  };
}

// Cleanup after each test
afterEach(() => {
  cleanup();
  // Force garbage collection
  if (global.gc) {
    global.gc();
  }
});

// Setup before each test
beforeEach(() => {
  // Clear all mocks
  jest.clearAllMocks();
});

// Global test timeout
jest.setTimeout(30000);
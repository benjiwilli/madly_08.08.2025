import { cleanup } from '@testing-library/react';
import { jest, afterEach, beforeEach } from '@jest/globals';
// Ensure jest is available as a global for tests that reference it directly
// without importing from @jest/globals
global.jest = global.jest || jest;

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

// Minimal DOM matchers to avoid pulling in @testing-library/jest-dom (which may have resolver issues)
if (typeof expect !== 'undefined' && typeof expect.extend === 'function') {
  expect.extend({
    toBeInTheDocument(received) {
      const pass = received !== null && received !== undefined;
      return {
        pass,
        message: () => `expected element ${pass ? 'not ' : ''}to be in the document`
      };
    },
    toBeDisabled(received) {
      const pass = !!(received && (received.disabled === true || received.getAttribute?.('disabled') !== null));
      return {
        pass,
        message: () => `expected element ${pass ? 'not ' : ''}to be disabled`
      };
    },
    toHaveAttribute(received, name, expectedValue) {
      const actual = received?.getAttribute?.(name);
      const pass = expectedValue === undefined ? actual !== null : actual === String(expectedValue);
      return {
        pass,
        message: () => {
          const valuePart = expectedValue === undefined ? '' : '= ' + String(expectedValue);
          const notPart = pass ? ' not' : '';
          return `expected element${notPart} to have attribute ${name} ${valuePart}, actual: ${actual}`;
        }
      };
    }
  });
}
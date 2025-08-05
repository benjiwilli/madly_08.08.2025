import '@testing-library/jest-dom';

// Provide minimal navigator polyfill for tests that reference hardwareConcurrency
if (typeof global.navigator === 'undefined') {
  Object.defineProperty(global, 'navigator', {
    value: { hardwareConcurrency: 2 },
    configurable: true,
  });
}

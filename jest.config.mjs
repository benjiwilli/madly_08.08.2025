export default {
  testMatch: [
    "<rootDir>/src/**/__tests__/**/*.(spec|test).(ts|tsx|js|jsx)",
    "<rootDir>/tests/**/*.(spec|test).(ts|tsx|js|jsx)"
  ],
  testPathIgnorePatterns: [
    "/node_modules/",
    "<rootDir>/e2e-tests/",
    "playwright\\.(spec|test)\\.(ts|js)$",
    "\\.e2e\\.(ts|js)$",
    "<rootDir>/tests/accessibility/.*\\.(spec|test)\\.(ts|js)$",
    "<rootDir>/tests/.*\\.a11y\\.spec\\.(ts|js)$"
  ],
  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": ["babel-jest", {
      presets: [
        ["@babel/preset-env", { targets: { node: "current" } }],
        ["@babel/preset-react", { runtime: "automatic" }]
      ]
    }]
  },
  transformIgnorePatterns: [
    "/node_modules/(?!(uuid|nanoid|lodash-es)/)"
  ],
  extensionsToTreatAsEsm: [".ts", ".tsx", ".jsx"],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node", "mjs"],
  testEnvironment: "jsdom",
  testEnvironmentOptions: {
    beforeParse(window) {
      // Prevent memory leaks in test environment
      window.indexedDB = require('fake-indexeddb');
      window.IDBKeyRange = require('fake-indexeddb/lib/FDBKeyRange');
    }
  },
  setupFilesAfterEnv: ["<rootDir>/tests/setupTests.js"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^(\\.{1,2}/.*)\\.js$": "$1",
    "^#supabaseMock$": "<rootDir>/tests/__mocks__/supabaseClient.mock.js",
    "\\.(css|less|scss|sass)$": "identity-obj-proxy"
  },
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
  maxWorkers: 1,
  workerIdleMemoryLimit: "1GB"
};
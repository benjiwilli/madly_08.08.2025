export default {
  testRunner: 'jest-circus/runner',
  testMatch: [
    "<rootDir>/src/**/__tests__/**/*.(spec|test).(ts|tsx|js|jsx)",
    // Only JS/JSX in tests/ (exclude TS to avoid picking up Playwright a11y TS suites)
    "<rootDir>/tests/**/*.(spec|test).(js|jsx)"
  ],
  testPathIgnorePatterns: [
    "/node_modules/",
    "<rootDir>/e2e-tests/",
    "playwright\\.(spec|test)\\.(ts|js)$",
    "\\.e2e\\.(ts|js)$",
    "<rootDir>/tests/accessibility/.*\\.(spec|test)\\.(ts|js)$",
    "<rootDir>/tests/accessibility/",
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
    "/node_modules/(?!(uuid|nanoid|lodash-es|react-router|react-router-dom)/)"
  ],
  extensionsToTreatAsEsm: [".ts", ".tsx", ".jsx"],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node", "mjs"],
  testEnvironment: "jsdom",
  runner: 'jest-circus/runner',
  // Avoid requiring Node-style polyfills here; handle in setupFilesAfterEnv
  setupFilesAfterEnv: ["<rootDir>/tests/setupTests.js"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    // Ensure tests importing ../src/utils/supabase.js get the mock
    "^\.\./src/utils/supabase\\.js$": "<rootDir>/tests/__mocks__/supabaseClient.mock.js",
    "^#supabaseMock$": "<rootDir>/tests/__mocks__/supabaseClient.mock.js",
    // Map any direct imports of src/utils/supabase.js to our Jest mock
    ".*/src/utils/supabase\\.js$": "<rootDir>/tests/__mocks__/supabaseClient.mock.js",
    "^tailwind-merge$": "<rootDir>/tests/__mocks__/stub.js",
    "^react-router-dom$": "<rootDir>/tests/__mocks__/react-router-dom.js",
    "^@testing-library/jest-dom$": "<rootDir>/tests/__mocks__/jest-dom.js",
    "\\.(css|less|scss|sass)$": "identity-obj-proxy"
  },
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
  maxWorkers: 1,
  workerIdleMemoryLimit: "1GB"
};
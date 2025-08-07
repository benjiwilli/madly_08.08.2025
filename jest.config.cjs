/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  moduleFileExtensions: ['js', 'jsx', 'json', 'ts', 'tsx'],
  transformIgnorePatterns: ['/node_modules/(?!exceljs|uuid|@supabase)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironmentOptions: {
    customExportConditions: ['node', 'node-addons'],
  },
  moduleNameMapper: {
    // Map both absolute and relative import styles for these modules to mocks
    '^src/services/multiTenantDatabase\\.js$': '<rootDir>/tests/__mocks__/multiTenantDatabase.js',
    '^\\.{2}/services/multiTenantDatabase\\.js$': '<rootDir>/tests/__mocks__/multiTenantDatabase.js',
    '^\\.{2}/\\.{2}/services/multiTenantDatabase\\.js$': '<rootDir>/tests/__mocks__/multiTenantDatabase.js',
    '^\\.{2}/src/services/multiTenantDatabase\\.js$': '<rootDir>/tests/__mocks__/multiTenantDatabase.js',
    '^\\.\\./\\.\\./src/services/multiTenantDatabase\\.js$': '<rootDir>/tests/__mocks__/multiTenantDatabase.js',

    '^src/utils/supabase\\.js$': '<rootDir>/tests/__mocks__/supabase.js',
    '^\\.{2}/utils/supabase\\.js$': '<rootDir>/tests/__mocks__/supabase.js',
    '^\\.{2}/\\.{2}/utils/supabase\\.js$': '<rootDir>/tests/__mocks__/supabase.js',
    '^\\.{2}/src/utils/supabase\\.js$': '<rootDir>/tests/__mocks__/supabase.js',
    '^\\.\\./\\.\\./src/utils/supabase\\.js$': '<rootDir>/tests/__mocks__/supabase.js',
    
    // Mock react-router-dom for tests
    '^react-router-dom$': '<rootDir>/tests/__mocks__/react-router-dom.js',
    
    // Mock navigator for analytics tests
    '^src/utils/analytics\\.js$': '<rootDir>/tests/__mocks__/analytics.js'
  },
  globals: {
    'ts-jest': {
      useESM: true,
    },
  },
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  preset: 'ts-jest/presets/default-esm'
};

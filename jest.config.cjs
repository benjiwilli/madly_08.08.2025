/** @type {import('jest').Config} */
/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  moduleFileExtensions: ['js', 'jsx', 'json'],
  transformIgnorePatterns: ['/node_modules/(?!exceljs|uuid)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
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
    '^\\.\\./\\.\\./src/utils/supabase\\.js$': '<rootDir>/tests/__mocks__/supabase.js'
  }
};

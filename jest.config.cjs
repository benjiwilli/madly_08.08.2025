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
};

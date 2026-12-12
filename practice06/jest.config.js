/** @type {import('jest').Config} */
module.exports = {
  testMatch: ["<rootDir>/src/**/*.test.js"],
  collectCoverageFrom: ["src/grades.js"],
  coverageThreshold: { global: { lines: 90, branches: 90, functions: 100, statements: 90 } },
};

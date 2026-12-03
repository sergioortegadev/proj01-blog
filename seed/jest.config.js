/** Configuración Jest para el job seed (validation-tools.md: npx jest --ci --passWithNoTests) */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: ['**/*.spec.ts'],
};

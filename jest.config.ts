import type {Config} from 'jest';

const config: Config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    moduleFileExtensions: ['ts', 'js'],
    testMatch: ['**/tests/**/*.test.ts', '**/tests/**/*.spec.ts'],
    collectCoverage: true,
    coverageDirectory: 'coverage',
    coveragePathIgnorePatterns: ["/node_modules/", "/dist/"],
    moduleNameMapper: {
        "^@src/(.*)$": "<rootDir>/src/$1"
    },
    setupFiles: ["<rootDir>/jest.setup.ts"],
};

export default config;

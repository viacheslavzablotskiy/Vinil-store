import globals from 'globals';
import { defineConfig } from 'eslint/config';
import eslintPluginPrettier from 'eslint-plugin-prettier';
import tsparser from '@typescript-eslint/parser';
import tseslint from '@typescript-eslint/eslint-plugin';
export default defineConfig([
    {
        ignores: ['node_modules/**', 'husky/**', 'dist/**'],
    },
    {
        files: ['**/*.ts'],
        plugins: {
            '@typescript-eslint': tseslint,
            prettier: eslintPluginPrettier,
        },
        languageOptions: {
            parser: tsparser,
            parserOptions: {
                project: './tsconfig.json',
            },
            globals: globals.node,
            sourceType: 'module',
        },
        rules: {
            '@typescript-eslint/no-unused-vars': 'warn',
            '@typescript-eslint/no-console': 'off',

            indent: ['error', 4],
            quotes: ['error', 'single'],
            semi: ['error', 'always'],
            'linebreak-style': ['error', 'unix'],
            'prettier/prettier': 'error',
        },
    },
]);

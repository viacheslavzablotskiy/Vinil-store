import globals from 'globals';
import { defineConfig } from 'eslint/config';
import eslintPluginPrettier from 'eslint-plugin-prettier';

export default defineConfig([
    {
        ignores: ['node_modules/**', 'husky/**'],
    },
    {
        files: ['**/*.{js,mjs,cjs}'],
        plugins: {
            prettier: eslintPluginPrettier,
        },
        languageOptions: { globals: globals.node },
        rules: {
            'no-unused-vars': 'warn',
            'no-console': 'off',

            indent: ['error', 4],
            quotes: ['error', 'single'],
            semi: ['error', 'always'],
            'linebreak-style': ['error', 'unix'],
            'prettier/prettier': 'error',
        },
    },

    {
        files: ['**/*.js'],
        languageOptions: { sourceType: 'commonjs' },
    },
]);

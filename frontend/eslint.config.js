import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

// Our coding standards ask for names that say what they hold.
const VAGUE_NAMES = ['data', 'info', 'temp', 'item', 'value', 'val'];

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  js.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'id-denylist': ['error', ...VAGUE_NAMES],
      'no-empty': ['error', { allowEmptyCatch: false }],
    },
  },
  prettierConfig,
]);

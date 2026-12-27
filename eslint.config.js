import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import { designSystemRestrictions } from './eslint/design-system.js';

const useTheEntryPoint = ['@chakra-ui/*', '@carbon/*', 'lucide-react', 'react-icons', 'react-icons/*'].map((group) => ({
  group: [group],
  message: 'Import components and icons from @ds.',
}));

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    // The app only talks to the design system through its entry point.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/design-system/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: useTheEntryPoint }] },
  },
  // Inside the design system: its own wrappers and icon set, never the raw ones.
  ...designSystemRestrictions,
]);

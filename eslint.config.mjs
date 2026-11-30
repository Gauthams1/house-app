import js from '@eslint/js';
import { builtinModules } from 'node:module';
import { rendererPackages } from './tooling/boundaries/layers.mjs';
import tseslint from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import a11y from 'eslint-plugin-jsx-a11y';
import importPlugin from 'eslint-plugin-import-x';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import prettier from 'eslint-config-prettier';
import { limits, safety } from './tooling/lint/rules.mjs';

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/coverage/**',
      'release/**',
      '.packaging/**',
    ],
  },
  js.configs.recommended,
  { files: ['**/*.mjs'], languageOptions: { globals: { process: 'readonly' } } },
  {
    files: ['tooling/acceptance/**/*.mjs'],
    languageOptions: { globals: { WebSocket: 'readonly', fetch: 'readonly' } },
  },
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ['**/*.ts', '**/*.tsx'],
  })),
  ...tseslint.configs.stylisticTypeChecked.map((config) => ({
    ...config,
    files: ['**/*.ts', '**/*.tsx'],
  })),
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { 'react-hooks': hooks, 'jsx-a11y': a11y, 'import-x': importPlugin },
    settings: {
      'jsx-a11y': {
        components: {
          Input: 'input',
          NativeSelect: 'select',
          Textarea: 'textarea',
          Checkbox: 'input',
          Slider: 'input',
          Label: 'label',
          Button: 'button',
        },
      },
      'import-x/resolver-next': [
        createTypeScriptImportResolver({ project: './tsconfig.json' }),
      ],
    },
    rules: {
      ...hooks.configs.recommended.rules,
      ...a11y.configs.recommended.rules,
      ...safety,
    },
  },
  { rules: limits },
  {
    files: rendererPackages.map((name) => `packages/*/${name}/src/**/*.{ts,tsx}`),
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: builtinModules, patterns: ['node:*', 'electron', '**/src/**'] },
      ],
    },
  },
  prettier,
);

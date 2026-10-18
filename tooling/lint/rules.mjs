export const limits = {
  'max-lines': ['error', { max: 200, skipBlankLines: false, skipComments: false }],
  'max-lines-per-function': [
    'error',
    { max: 50, skipBlankLines: false, skipComments: false, IIFEs: false },
  ],
  complexity: ['error', 9],
  'max-depth': ['error', 3],
  'max-params': ['error', 4],
  'max-statements': ['error', 10],
  'max-nested-callbacks': ['error', 2],
};

export const safety = {
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/explicit-function-return-type': 'error',
  '@typescript-eslint/no-floating-promises': 'error',
  '@typescript-eslint/no-misused-promises': 'error',
  'import-x/no-cycle': ['error', { ignoreExternal: true }],
  'import-x/no-relative-packages': 'error',
  'import-x/no-extraneous-dependencies': [
    'error',
    { devDependencies: ['**/*.test.ts', '**/*.test-support.ts', '**/*.config.ts'] },
  ],
  'no-restricted-imports': ['error', { patterns: ['**/src/*', '**/src/**'] }],
};

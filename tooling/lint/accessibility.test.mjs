import { Linter } from 'eslint';
import a11y from 'eslint-plugin-jsx-a11y';
import { expect, it } from 'vitest';

it('enforces accessibility rules with the installed ESLint version', () => {
  const config = {
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { 'jsx-a11y': a11y },
    rules: {
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/label-has-associated-control': 'error',
    },
  };
  const messages = new Linter().verify(
    'const view = <><img src="asset.png" /><label>Room</label></>;',
    config,
  );
  expect(messages.map((message) => message.ruleId)).toContain('jsx-a11y/alt-text');
  expect(messages.map((message) => message.ruleId)).toContain(
    'jsx-a11y/label-has-associated-control',
  );
});

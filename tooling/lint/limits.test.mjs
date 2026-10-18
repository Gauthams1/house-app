import { Linter } from 'eslint';
import { expect, it } from 'vitest';

import { limits } from './rules.mjs';

function violations(code) {
  return new Linter().verify(code, { rules: limits }).map((message) => message.ruleId);
}
it('rejects an eleventh statement', () => {
  const code = `function edit() { ${'save();'.repeat(11)} }`;
  expect(violations(code)).toContain('max-statements');
});
it('counts comments and blank lines within file limits', () => {
  expect(violations('// comment\n'.repeat(201))).toContain('max-lines');
});
it('rejects a function longer than fifty lines', () => {
  expect(violations(`function edit() {\n${'\n'.repeat(50)}}`)).toContain(
    'max-lines-per-function',
  );
});
it('rejects complexity ten', () => {
  expect(violations(`function edit(x) { ${'if(x) save();'.repeat(9)} }`)).toContain(
    'complexity',
  );
});
it('accepts the statement boundary', () => {
  expect(violations(`function edit() { ${'save();'.repeat(10)} }`)).not.toContain(
    'max-statements',
  );
});

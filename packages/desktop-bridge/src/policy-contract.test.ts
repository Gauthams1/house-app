import { expect, it } from 'vitest';
import {
  defaultMcpPolicy,
  parseMcpPolicy,
  parseMcpPolicyState,
  parseMcpPolicyUpdate,
} from './index';
it('round-trips policy without sharing mutable grants', () => {
  const input = defaultMcpPolicy();
  const parsed = parseMcpPolicy(input);
  expect(parsed).toEqual(input);
  parsed.scopes.plot.write = false;
  expect(input.scopes.plot.write).toBe(true);
});
it('migrates old policies with new application/library scopes denied', () => {
  const { application, library, ...oldScopes } = defaultMcpPolicy().scopes;
  expect(application.write && library.write).toBe(true);
  const parsed = parseMcpPolicy({ version: 1, scopes: oldScopes, disabledTools: [] });
  expect(parsed.scopes.application).toEqual({ read: false, write: false });
  expect(parsed.scopes.library).toEqual({ read: false, write: false });
});
it('rejects extra fields, invalid grants and unknown hidden tools', () => {
  const policy = defaultMcpPolicy();
  expect(() => parseMcpPolicy({ ...policy, extra: true })).toThrow();
  expect(() =>
    parseMcpPolicy({
      ...policy,
      scopes: { ...policy.scopes, assets: { read: true, write: true } },
    }),
  ).toThrow();
  expect(() => parseMcpPolicy({ ...policy, disabledTools: ['unknown'] })).toThrow();
});
it.each([-1, 0.5, Infinity, Number.MAX_SAFE_INTEGER + 1])(
  'rejects invalid policy revision %s',
  (revision) => {
    const policy = defaultMcpPolicy();
    expect(() => parseMcpPolicyUpdate({ policy, revision })).toThrow();
    expect(() => parseMcpPolicyState({ policy, revision, error: '' })).toThrow();
  },
);
it('preserves valid revision and error through the public boundary', () => {
  const policy = defaultMcpPolicy();
  expect(parseMcpPolicyUpdate({ policy, revision: 3 })).toEqual({ policy, revision: 3 });
  expect(parseMcpPolicyState({ policy, revision: 3, error: 'fixture' }).error).toBe(
    'fixture',
  );
});

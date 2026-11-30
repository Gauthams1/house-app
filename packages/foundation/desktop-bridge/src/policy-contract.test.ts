import { expect, it } from 'vitest';
import {
  allowAllMcpPolicy,
  defaultMcpPolicy,
  mcpScopes,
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
  const { application, library, ...oldScopes } = allowAllMcpPolicy().scopes;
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
it('defaults project-library and app-navigation writes off and every other writable scope on', () => {
  const { scopes } = defaultMcpPolicy();
  for (const id of ['application', 'library'] as const)
    expect(scopes[id]).toEqual({ read: true, write: false });
  for (const scope of mcpScopes.filter(
    (s) => s.writable && s.id !== 'application' && s.id !== 'library',
  ))
    expect(scopes[scope.id]).toEqual({ read: true, write: true });
});
it('keeps an explicit opt-in through parsing and offers an allow-all policy for the UI', () => {
  const policy = allowAllMcpPolicy();
  expect(policy.scopes.application.write && policy.scopes.library.write).toBe(true);
  expect(parseMcpPolicy(JSON.parse(JSON.stringify(policy)))).toEqual(policy);
  expect(defaultMcpPolicy().scopes.library.write).toBe(false);
});

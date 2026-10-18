import { expect, it } from 'vitest';
import {
  clientSetup,
  codexEnvironmentSetup,
  clientVerification,
} from '@house/desktop-bridge';
import { parseConnectionCheck, parseObservedClients } from '@house/desktop-bridge';
const endpoint = 'http://127.0.0.1:5932/mcp';
it('generates supported client configuration with the active endpoint and bearer token', () => {
  expect(clientSetup('Claude Code', endpoint, 'fixture')).toContain(
    "--header 'Authorization: Bearer fixture'",
  );
  expect(clientSetup('Claude Code', endpoint, 'fixture')).toContain(
    '--transport http --scope user house',
  );
  expect(clientSetup('Codex', endpoint, 'fixture')).toBe(
    `[mcp_servers.house]\nurl = "${endpoint}"\nhttp_headers = { Authorization = "Bearer fixture" }`,
  );
  expect(JSON.parse(clientSetup('OpenCode', endpoint, 'fixture'))).toMatchObject({
    mcp: {
      house: {
        type: 'remote',
        url: endpoint,
        enabled: true,
        oauth: false,
        headers: { Authorization: 'Bearer fixture' },
      },
    },
  });
  expect(codexEnvironmentSetup(endpoint, 'fixture')).toContain(
    '--bearer-token-env-var HOUSE_MCP_TOKEN',
  );
  expect(clientVerification('OpenCode')).toContain('opencode mcp list');
});
it('shell-quotes credentials and validates typed diagnostics at the renderer boundary', () => {
  expect(clientSetup('Claude Code', endpoint, "a'b$(touch x)")).toContain(
    "'Authorization: Bearer a'\"'\"'b$(touch x)'",
  );
  expect(() =>
    parseConnectionCheck({
      protocolVersion: '2025-11-25',
      tools: [{ name: 'a', description: 'b', readOnly: 'true' }],
    }),
  ).toThrow();
  expect(() =>
    parseObservedClients([{ name: 'a', version: 'b', lastSeenAt: NaN }]),
  ).toThrow();
  expect(parseObservedClients(undefined)).toEqual([]);
});

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { mcpClients } from '@house/desktop-bridge';

const connection = vi.hoisted(() => ({
  status: { running: false, endpoint: '', token: '', requests: 0 },
  message: '',
}));
vi.mock('@house/settings', () => ({
  useConnection: (): object => ({ ...connection, refresh: vi.fn(), busy: false }),
}));

const { CommandsPanel } = await import('./CommandsPanel');

function render(): string {
  return renderToStaticMarkup(createElement(CommandsPanel, { openSettings: vi.fn() }));
}

beforeEach(() => {
  connection.status = { running: false, endpoint: '', token: '', requests: 0 };
  connection.message = '';
});

it('uses the same client names as Settings and marks one as pressed', () => {
  const html = render();
  for (const name of mcpClients) expect(html).toContain(`>${name}</button>`);
  expect(html).toContain('aria-label="Assistant client"');
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(html).not.toContain('>OpenAI<');
});

it('no longer claims command sessions are missing while the server works', () => {
  connection.status = {
    running: true,
    endpoint: 'http://127.0.0.1:5890/mcp',
    token: 't',
    requests: 3,
  };
  const html = render();
  expect(html).not.toContain('not connected in this build');
  expect(html).toContain('Home MCP server is running at http://127.0.0.1:5890/mcp');
  expect(html).toContain('Set up Claude Code in Settings → Connections');
});

it('points a stopped server to Settings and reports errors as alerts', () => {
  connection.message = 'Could not refresh connection status';
  const html = render();
  expect(html).toContain(
    'Home MCP server is stopped. Start it in Settings → Connections',
  );
  expect(html).toContain('role="alert"');
  expect(html).toContain('Could not refresh connection status');
});

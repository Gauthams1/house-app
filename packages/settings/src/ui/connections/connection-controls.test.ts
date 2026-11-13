import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { expect, it, vi } from 'vitest';
import { createEditorStore } from '@house/editor-state';
import type { ConnectionStatus } from '@house/desktop-bridge';
import { ClientSetup } from './ClientSetup';
import { ModelWriteAccess } from './ModelWriteAccess';

const running: ConnectionStatus = {
  running: true,
  endpoint: 'http://127.0.0.1:5890/mcp',
  token: 'token',
  requests: 0,
};

function render(node: ReactElement): string {
  return renderToStaticMarkup(
    createElement(Provider, { store: createEditorStore(), children: node }),
  );
}

function grant(scope: 'project' | 'session', enabled: boolean): string {
  return render(
    createElement(ModelWriteAccess, { running: true, enabled, scope, refresh: vi.fn() }),
  );
}

function pressed(html: string): string[] {
  const buttons = html.match(/<button[^>]*>[^<]*/g) ?? [];
  return buttons
    .filter((tag) => tag.includes('aria-pressed="true"'))
    .map((tag) => tag.replace(/<button[^>]*>/, ''));
}

it('names the client picker and marks only the selected client as pressed', () => {
  const html = render(createElement(ClientSetup, { status: running, port: 5890 }));
  expect(html).toContain('role="group" aria-label="MCP client"');
  expect(pressed(html)).toEqual(['Claude Code']);
});

it('does not use tab-list styling that hid the pressed state of toggles', () => {
  const html = render(createElement(ClientSetup, { status: running, port: 5890 }));
  expect(html).not.toContain('connection-tabs');
  expect(grant('project', true)).not.toContain('connection-tabs');
});

it('exposes the token reveal as an action, not a pressed toggle with a flipping label', () => {
  const html = render(createElement(ClientSetup, { status: running, port: 5890 }));
  expect(html).toContain('>Reveal token<');
  expect(html).not.toMatch(/aria-pressed="[a-z]+"[^>]*>Reveal token/);
});

it('names the model-edit scope group and keeps option labels stable', () => {
  const on = grant('project', true);
  const off = grant('project', false);
  expect(on).toContain('role="group" aria-label="Model editing scope"');
  expect(pressed(on)).toEqual(['Allow edits in the current project']);
  expect(pressed(off)).toEqual([]);
  expect(on).not.toContain('Revoke');
  expect(on).toContain('Allow edits across projects this session');
});

it('marks the session scope pressed when the session grant is active', () => {
  expect(pressed(grant('session', true))).toEqual([
    'Allow edits across projects this session',
  ]);
});

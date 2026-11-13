import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { expect, it, vi } from 'vitest';
import {
  createEditorStore,
  preferencesChanged,
  workspacePolicyChanged,
} from '@house/editor-state';
import type { ConnectionStatus } from '@house/desktop-bridge';
import { ConnectionDiagnostics } from './ConnectionDiagnostics';
import { ConnectionPrompts } from './ConnectionPrompts';
import { ModelWriteAccess } from './ModelWriteAccess';
import { connectionErrorMessage } from './useConnection';

type EditorStore = ReturnType<typeof createEditorStore>;
const status = (running: boolean): ConnectionStatus => ({
  running,
  endpoint: 'http://127.0.0.1:5890/mcp',
  token: 'token',
  requests: 0,
});

function render(node: ReactElement, setup?: (store: EditorStore) => void): string {
  const store = createEditorStore();
  setup?.(store);
  return renderToStaticMarkup(createElement(Provider, { store, children: node }));
}

function grant(running: boolean, readOnly = false): string {
  return render(
    createElement(ModelWriteAccess, {
      running,
      enabled: false,
      scope: 'project',
      refresh: vi.fn(),
    }),
    (store) => store.dispatch(workspacePolicyChanged({ limit: 50, readOnly })),
  );
}

/** The ids that disabled buttons point at must exist and carry the reason text. */
function reasonFor(html: string, text: string): void {
  const ids = [...html.matchAll(/aria-describedby="([^"]+)"/g)].map((m) => m[1] ?? '');
  expect(ids.length).toBeGreaterThan(0);
  for (const id of ids) expect(html).toContain(`<small id="${id}">${text}</small>`);
}

it('explains why model edit buttons are disabled while the server is stopped', () => {
  const html = grant(false);
  expect(html.match(/\sdisabled=""/g)).toHaveLength(2);
  reasonFor(html, 'Start the server in step 02 to grant model edits.');
});

it('explains that the reviewer role blocks model edits', () => {
  const html = grant(true, true);
  expect(html.match(/\sdisabled=""/g)).toHaveLength(2);
  reasonFor(html, 'Reviewer role blocks edits.');
});

it('adds no description and no disabled state when edits can be granted', () => {
  const html = grant(true);
  expect(html).not.toContain('aria-describedby');
  expect(html).not.toContain(' disabled=""');
});

it('explains why the server check is disabled and drops the reason once running', () => {
  const stopped = render(
    createElement(ConnectionDiagnostics, { status: status(false), refresh: vi.fn() }),
  );
  reasonFor(stopped, 'Start the server in step 02 to run this check.');
  const live = render(
    createElement(ConnectionDiagnostics, { status: status(true), refresh: vi.fn() }),
  );
  expect(live).not.toContain('aria-describedby');
});

it('keeps the developer repository handoff and machine path out of normal use', () => {
  const normal = render(createElement(ConnectionPrompts));
  expect(normal).not.toContain('Repository implementation handoff');
  expect(normal).not.toContain('/Users/');
});

it('offers the repository handoff only in developer mode, without a machine path', () => {
  const html = render(createElement(ConnectionPrompts), (store) =>
    store.dispatch(
      preferencesChanged({ ...store.getState().preferences, developerMode: true }),
    ),
  );
  expect(html).toContain('Repository implementation handoff');
  expect(html).not.toContain('/Users/');
});

it('turns a busy port into a plain message naming the port', () => {
  const raw = new Error(
    "Error invoking remote method 'connection:start': Error: listen EADDRINUSE: address already in use 127.0.0.1:5890",
  );
  expect(connectionErrorMessage(raw, 5890)).toBe(
    'Port 5890 is busy. Choose another port.',
  );
});

it('strips the IPC wrapper from other errors and handles non-errors', () => {
  const raw = new Error("Error invoking remote method 'connection:start': Error: Denied");
  expect(connectionErrorMessage(raw, 5890)).toBe('Denied');
  expect(connectionErrorMessage(new Error('Requires Electron'), 5890)).toBe(
    'Requires Electron',
  );
  expect(connectionErrorMessage('boom', 5890)).toBe('Connection failed.');
});

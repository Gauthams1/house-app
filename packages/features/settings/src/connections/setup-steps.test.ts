import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  createEditorStore,
  preferencesChanged,
  workspacePolicyChanged,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import {
  accessFixture,
  passed,
  runningServer,
  stoppedServer,
  TOKEN,
} from './access-fixture';
import { AssistantStep } from './AssistantStep';
import { EditsStep } from './EditsStep';
import { RequestStep } from './RequestStep';
import { ServerStep, TestStep } from './ServerSteps';
import { doneSteps, nextStep } from './useAccess';
import type { Access } from './useAccess';
import { connectionErrorMessage } from './useConnection';
beforeEach(() => {
  vi.stubGlobal('window', {});
});
afterEach(() => {
  vi.unstubAllGlobals();
});
function render(node: ReactElement, prepare?: (store: EditorStore) => void): string {
  const store = createEditorStore();
  prepare?.(store);
  return renderToStaticMarkup(createElement(Provider, { store, children: node }));
}
const setup = (status: Access['status']): string =>
  render(
    createElement(AssistantStep, {
      access: accessFixture({ status }),
      client: 'Claude Code',
      choose: vi.fn(),
    }),
  );
const edits = (change: Partial<Access>, readOnly = false): string =>
  render(createElement(EditsStep, { access: accessFixture(change) }), (store) =>
    store.dispatch(workspacePolicyChanged({ limit: 50, readOnly })),
  );
const pressed = (html: string): string[] =>
  [...html.matchAll(/<button[^>]*aria-pressed="true"[^>]*>([^<]*)/g)].map(
    ([, name = '']) => name,
  );
/** Every disabled button points at the sentence that says why. */
function reasonFor(html: string, text: string): void {
  const ids = [...html.matchAll(/ disabled=""[^>]*aria-describedby="([^"]+)"/g)];
  expect(ids.length).toBeGreaterThan(0);
  for (const [, id = ''] of ids) expect(html).toMatch(new RegExp(`id="${id}">${text}`));
}
it('hides the token until you ask for it, and marks only the chosen assistant', () => {
  const html = setup(runningServer);
  expect(html).not.toContain(TOKEN);
  expect(html).toContain('token hidden; the copy includes it');
  expect(html).toContain('The copy includes your private token.');
  expect(html).toContain('>Show token<');
  expect(html).not.toMatch(/aria-pressed="[a-z]+"[^>]*>Show token/);
  expect(pressed(html)).toEqual(['Claude Code']);
});
it('gives a command to complete while the server is stopped', () => {
  const html = setup(stoppedServer);
  expect(html).toContain('http://127.0.0.1:5890/mcp');
  expect(html).toContain('Bearer REPLACE_WITH_HOUSE_TOKEN');
  expect(html).not.toContain('Show token');
});
it('explains in a browser why the server cannot start here', () => {
  const access = accessFixture({ status: stoppedServer });
  const html = render(createElement(ServerStep, { access }));
  expect(html.match(/ disabled=""/g)).toHaveLength(2);
  reasonFor(html, 'The server needs Home for macOS.');
});
it('needs a running server and an architect to allow model edits', () => {
  reasonFor(edits({ status: stoppedServer }), 'Start the server in step 02 first.');
  reasonFor(edits({}, true), 'Reviewers can&#x27;t allow edits.');
  expect(edits({})).not.toContain(' disabled=""');
  expect(edits({})).toContain('Model edits are off.');
});
it('shows where edits are allowed, with a way to end it', () => {
  const project = edits({ edits: 'project' });
  expect(pressed(project)).toEqual(['Allow edits in this project']);
  expect(project).toContain('Model edits are on in this project.');
  expect(project).toContain('>Stop allowing edits<');
  expect(pressed(edits({ edits: 'session' }))).toEqual(['Allow edits in all projects']);
  expect(pressed(edits({}))).toEqual([]);
  expect(edits({})).not.toContain('Stop allowing edits');
});
it('tests only a running server', () => {
  const page = (change: Partial<Access>): string =>
    render(createElement(TestStep, { access: accessFixture(change) }));
  reasonFor(page({ status: stoppedServer }), 'Start the server in step 02 first.');
  expect(page({})).not.toContain('aria-describedby');
  expect(page({})).toContain('Not tested.');
  expect(page({ tested: passed })).toContain('MCP 2025-11-25');
});
it('keeps the request about the source code out of normal use', () => {
  const page = createElement(RequestStep);
  expect(render(page)).not.toContain('Repository request');
  const html = render(page, (store) =>
    store.dispatch(
      preferencesChanged({ ...store.getState().preferences, developerMode: true }),
    ),
  );
  expect(html).toContain('Repository request');
  expect(html).not.toContain('/Users/');
});
it('leads from a stopped server to allowed edits', () => {
  const clients = [{ name: 'Claude Code', version: '2.1', lastSeenAt: 1 }];
  const seen = { ...runningServer, clients };
  const states: Partial<Access>[] = [
    { status: stoppedServer },
    {},
    { tested: passed },
    { status: seen },
    { status: seen, edits: 'project' },
  ];
  expect(states.map((state) => nextStep(accessFixture(state)))).toEqual([2, 3, 4, 5, 6]);
  expect(doneSteps(accessFixture({ status: stoppedServer }), true)).toEqual([
    true,
    false,
    false,
    false,
    false,
    false,
  ]);
  const last = doneSteps(accessFixture({ status: seen, edits: 'session' }), true);
  expect(last.filter(Boolean)).toHaveLength(5);
});
it('says plainly why the server did not start', () => {
  const busy =
    "Error invoking remote method 'connection:start': Error: listen EADDRINUSE: address already in use 127.0.0.1:5890";
  expect(connectionErrorMessage(new Error(busy), 5890)).toBe(
    'Port 5890 is busy. Choose another port.',
  );
  const denied = "Error invoking remote method 'connection:start': Error: Denied";
  expect(connectionErrorMessage(new Error(denied), 5890)).toBe('Denied');
  expect(connectionErrorMessage('boom', 5890)).toBe('The server did not start.');
});

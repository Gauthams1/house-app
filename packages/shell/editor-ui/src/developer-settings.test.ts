import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { preferencesChanged } from '@house/editor-state';
import { appCommandSchema } from '@house/project-model';
import { changeAppSession, appSession } from '@house/editor-react';
import { visibleSettingsSections, visibleSettingsTab } from '@house/settings';
import { createRendererStore } from './rendererStore';
import { applicationSnapshot } from './application-snapshot';
import { applyApplicationCommand } from './application-actions';
import { currentProject } from './projects/project-transfer';
import { MemoryStorage } from './projects/storage-fixture';
beforeEach(() => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  changeAppSession({ page: 'home', tab: 'general', view: 'plan', selected: '' });
});
afterEach(() => {
  vi.unstubAllGlobals();
});
it('defaults off, persists an explicit local toggle and leaves model/history unchanged', () => {
  const store = createRendererStore();
  const before = currentProject(store);
  expect(store.getState().preferences.developerMode).toBe(false);
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, developerMode: true }),
  );
  expect(createRendererStore().getState().preferences.developerMode).toBe(true);
  expect(currentProject(store)).toEqual(before);
  expect(store.getState().workspace.past).toHaveLength(0);
});
it('hides developer routes when off, exposes them when on and normalizes a stale tab', () => {
  expect(visibleSettingsSections(false).some((s) => s.id === 'developer-tickets')).toBe(
    false,
  );
  expect(visibleSettingsSections(true).some((s) => s.id === 'developer-components')).toBe(
    true,
  );
  expect(visibleSettingsTab('developer-tickets', false)).toBe('general');
  expect(visibleSettingsTab('unknown', true)).toBe('general');
});
it('uses the same gate for application navigation and advertised tabs', () => {
  const store = createRendererStore();
  const command = {
    type: 'navigate',
    page: 'settings',
    tab: 'developer-tickets',
  } as const;
  expect(() => {
    applyApplicationCommand(store, command);
  }).toThrow('Unknown');
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, developerMode: true }),
  );
  applyApplicationCommand(store, command);
  expect(appSession().tab).toBe('developer-tickets');
  expect(applicationSnapshot(store).settingsTabs).toContain('developer-tickets');
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, developerMode: false }),
  );
  expect(applicationSnapshot(store).tab).toBe('general');
  expect(applicationSnapshot(store).settingsTabs).not.toContain('developer-tickets');
});
it('does not allow an assistant preference patch to turn on developer mode', () => {
  expect(
    appCommandSchema.safeParse({ type: 'preferences', patch: { developerMode: true } })
      .success,
  ).toBe(false);
});

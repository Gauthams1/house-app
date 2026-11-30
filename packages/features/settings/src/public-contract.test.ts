import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { expect, it, vi } from 'vitest';
import { createEditorStore, preferencesChanged } from '@house/editor-state';
import { SettingsPage, settingsSections } from './index';
import type { SettingsServices } from './index';
function fixture(): SettingsServices {
  return {
    action: vi.fn((id: string) => `action:${id}`),
    preview: vi.fn((id: string) => `preview:${id}`),
    storageError: () => '',
    checkpoints: () => [],
    clearRecovery: vi.fn(),
    download: vi.fn(),
    projects: () => [],
    subscribeProjects: () => vi.fn(),
    projectId: () => 'fixture',
  };
}
function render(
  tab: string,
  developerMode = false,
): { html: string; services: SettingsServices } {
  const store = createEditorStore();
  store.dispatch(preferencesChanged({ ...store.getState().preferences, developerMode }));
  const before = store.getState();
  const services = fixture();
  const html = renderToStaticMarkup(
    createElement(Provider, {
      store,
      children: createElement(SettingsPage, {
        services,
        tab,
        goHome: vi.fn(),
        openProject: vi.fn(),
      }),
    }),
  );
  expect(store.getState()).toBe(before);
  return { html, services };
}
it.each(settingsSections)(
  'renders public section $id using injected services',
  ({ id, title }) => {
    const { html } = render(id);
    expect(html).toContain(`aria-label="${title.replaceAll('&', '&amp;')}"`);
    expect(html).toContain('Return to Design');
  },
);
it('delegates files actions and appearance previews through the service contract', () => {
  const files = render('files');
  const appearance = render('appearance');
  expect(files.services.action).toHaveBeenCalledWith('files');
  expect(appearance.services.preview).toHaveBeenCalledWith('appearance');
  expect(files.services.download).not.toHaveBeenCalled();
  expect(files.services.clearRecovery).not.toHaveBeenCalled();
});
it('hides developer navigation and normalizes stale controlled tabs', () => {
  const { html } = render('developer-tickets');
  expect(html).toContain('aria-label="General"');
  expect(html).not.toContain('>UI Components<');
  expect(html).not.toContain('>Tickets<');
});
it('exposes developer navigation only after the local preference is enabled', () => {
  const { html } = render('general', true);
  expect(html).toContain('>UI Components<');
  expect(html).toContain('>Tickets<');
});

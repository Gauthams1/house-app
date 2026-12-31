import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { beforeEach, expect, it, vi } from 'vitest';
import { createEditorStore, preferencesChanged } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import { SettingsPage, settingsSections } from './index';
import { preferenceFields } from './registry/preference-fields';
import { servicesFixture } from './services/services-fixture';
beforeEach(() => {
  vi.stubGlobal('window', {});
  return (): void => {
    vi.unstubAllGlobals();
  };
});
function render(tab: string, change: Partial<Preferences> = {}): string {
  const store = createEditorStore();
  store.dispatch(preferencesChanged({ ...store.getState().preferences, ...change }));
  const before = store.getState();
  const services = { ...servicesFixture(), download: vi.fn(), clearRecovery: vi.fn() };
  const page = createElement(SettingsPage, { services, tab });
  const html = renderToStaticMarkup(createElement(Provider, { store, children: page }));
  expect(store.getState()).toBe(before);
  expect(services.download).not.toHaveBeenCalled();
  expect(services.clearRecovery).not.toHaveBeenCalled();
  return html;
}
const written = (text: string): string => text.replaceAll('&', '&amp;');
it.each(settingsSections)('titles $id once and marks it in the list', (section) => {
  const html = render(section.id);
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain(`<h1 id="settings-title">${written(section.title)}</h1>`);
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
});
it('shows each preference on its own page and on no other', () => {
  for (const { id } of settingsSections) {
    const html = render(id);
    for (const [page, fields] of Object.entries(preferenceFields))
      for (const { label, control } of fields.filter((f) => f.control === 'check'))
        expect(html.includes(`>${label}</label>`), `${label} on ${id}, ${control}`).toBe(
          page === id,
        );
  }
});
it('places the drawings and controls of the app', () => {
  expect(render('general')).toContain('drawing:title-block');
  expect(render('drawings')).toContain('drawing:sheet');
  expect(render('defaults')).toContain('control:new-project');
  expect(render('drawings')).toContain('control:export-drawing');
  expect(render('files')).toContain('control:project-file');
});
it('hides developer pages until developer mode is on, and falls back to General', () => {
  const hidden = render('developer-tickets');
  expect(hidden).toContain('<h1 id="settings-title">General</h1>');
  expect(hidden).not.toContain('Tickets');
  expect(render('general', { developerMode: true })).toContain('UI components');
});
it('lets a reviewer read the project name but not change it', () => {
  expect(render('general', { role: 'reviewer' })).toMatch(/<input[^>]* disabled=""/);
  expect(render('general')).not.toMatch(/<input[^>]* disabled=""/);
});
it('says the version of the app that it is given', () => {
  expect(render('about')).toContain('Version 4.5.6');
});
it('previews the file that Export makes', () => {
  expect(render('exchange')).toContain('First 2000 characters');
  expect(render('exchange', { exportFormat: 'svg' })).toContain('drawing:sheet');
  expect(render('exchange', { exportFormat: 'csv' })).toContain('<table');
});

import { createElement } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { Provider } from 'react-redux';
import { expect, it } from 'vitest';
import {
  activeLevelChanged,
  createEditorStore,
  preferencesChanged,
  projectFileOpened,
} from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import { referenceVilla } from '@house/project-model';
import { DrawingPreview } from './DrawingPreview';
import { drawingSvg } from './export-project';
const villa = referenceVilla('Reference villa');
interface Shown {
  html: string;
  /** What Export would write now. */
  exported: string;
}
async function show(level: string, over: Partial<Preferences>): Promise<Shown> {
  const store = createEditorStore();
  store.dispatch(projectFileOpened(villa));
  store.dispatch(activeLevelChanged(level));
  store.dispatch(preferencesChanged({ ...store.getState().preferences, ...over }));
  const preview = createElement(DrawingPreview);
  const { prelude } = await prerenderToNodeStream(
    createElement(Provider, { store, children: preview }),
  );
  const parts: string[] = [];
  for await (const part of prelude) parts.push(String(part));
  const { preferences } = store.getState();
  return { html: parts.join(''), exported: await drawingSvg(villa, preferences, level) };
}

it('shows the sheet that Export makes, with its size and scale', async () => {
  const { html, exported } = await show('L1', { scale: '200' });
  const [, picture = ''] = /src="data:image\/svg\+xml,([^"]*)"/.exec(html) ?? [];
  expect(decodeURIComponent(picture.replaceAll('&#x27;', "'"))).toBe(exported);
  expect(html).toContain('alt="First floor plan of Reference villa, 1:200 on A3"');
  expect(html).toContain('A3 · 1:200');
});
it('says so when the house needs a smaller scale than the one chosen', async () => {
  const { html } = await show('G', { sheet: 'A4', scale: '50' });
  expect(html).toContain('Drawn at 1:125 to fit A4');
  expect(html).toContain('alt="Ground floor plan of Reference villa, 1:125 on A4"');
});

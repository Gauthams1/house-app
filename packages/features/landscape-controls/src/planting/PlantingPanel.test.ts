import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { expect, it } from 'vitest';
import {
  buildingCommandIssued,
  createEditorStore,
  preferencesChanged,
  shortAssetName,
} from '@house/editor-state';
import { PlantingPanel } from './PlantingPanel';
import { species } from './plants';

function render(withPlot: boolean, readOnly = false): string {
  const store = createEditorStore();
  const { revision } = store.getState().workspace;
  if (withPlot)
    store.dispatch(buildingCommandIssued({ revision, command: { type: 'initialize' } }));
  if (readOnly)
    store.dispatch(
      preferencesChanged({ ...store.getState().preferences, role: 'reviewer' }),
    );
  return renderToStaticMarkup(
    createElement(Provider, { store, children: createElement(PlantingPanel) }),
  );
}

it('needs a plot to plant on', (): void => {
  expect(render(false)).toBe('');
});

it('starts with the first plant of the library, by the name that people read', (): void => {
  const html = render(true);
  for (const text of ['Plant', 'How many', 'Space between', 'Add plants', 'Place one'])
    expect(html).toContain(text);
  expect(species).toHaveLength(17);
  expect(html).toContain(shortAssetName(species[0]?.name ?? 'missing'));
});

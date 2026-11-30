import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { expect, it, vi } from 'vitest';
import { buildingCommandIssued, createEditorStore } from '@house/editor-state';
import { PlantingPanel } from './PlantingPanel';
import { placeCommands, species } from './plants';

function render(withBuilding: boolean, withPlant = false): string {
  const store = createEditorStore();
  const { revision } = store.getState().workspace;
  if (withBuilding)
    store.dispatch(buildingCommandIssued({ revision, command: { type: 'initialize' } }));
  const asset = species[0];
  if (withPlant && asset)
    store.dispatch(
      buildingCommandIssued({
        revision: store.getState().workspace.revision,
        command: {
          type: 'batch',
          commands: placeCommands([], asset, 'G', [{ x: 22, y: 18 }]),
        },
      }),
    );
  const panel = createElement(PlantingPanel, { selected: undefined, select: vi.fn() });
  return renderToStaticMarkup(createElement(Provider, { store, children: panel }));
}

it('asks for a building before offering plants', (): void => {
  const html = render(false);
  expect(html).toContain('Set up the building to add plants.');
  expect(html).not.toContain('Scatter plants');
});

it('shows species, scatter settings and an empty plant list', (): void => {
  const html = render(true);
  for (const text of ['Planting', 'Species', 'Place one', 'Scatter plants', 'Seed'])
    expect(html).toContain(text);
  expect(html).toContain('No plants placed yet.');
  for (const asset of species) expect(html).toContain(asset.id);
});

it('lists placed plants', (): void => {
  const html = render(true, true);
  expect(html).toContain('Placed plants (1)');
  expect(html).toContain('(22.0, 18.0)');
});

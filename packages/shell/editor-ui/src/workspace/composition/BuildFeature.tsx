import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { BuildPanel } from '@house/building-controls';
import { PlantingPanel } from '@house/landscape-controls';
import { usePanelController } from '@house/panel-system';
import { useFirstRoom } from './useFirstRoom';
export function BuildFeature({
  selected,
}: {
  selected: Element | undefined;
}): ReactElement {
  const { dispatch } = usePanelController();
  useFirstRoom((): void => {
    dispatch({ type: 'open', id: 'build' });
  });
  return (
    <BuildPanel
      selected={selected}
      inspect={(): void => {
        dispatch({ type: 'open', id: 'properties' });
        requestAnimationFrame(() => document.getElementById('instance-name')?.focus());
      }}
    >
      <PlantingPanel />
    </BuildPanel>
  );
}

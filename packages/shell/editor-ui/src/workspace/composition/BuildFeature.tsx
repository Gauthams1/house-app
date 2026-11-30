import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { BuildPanel } from '@house/building-controls';
import { PlantingPanel } from '@house/landscape-controls';
import { usePanelController } from '@house/panel-system';
export function BuildFeature({
  selected,
  select,
}: {
  selected: Element | undefined;
  select: (id: string) => void;
}): ReactElement {
  const { dispatch } = usePanelController();
  return (
    <>
      <BuildPanel
        selected={selected}
        select={(id): void => {
          select(id);
          dispatch({ type: 'open', id: 'properties' });
        }}
        inspect={(): void => {
          dispatch({ type: 'open', id: 'properties' });
          requestAnimationFrame(() => document.getElementById('instance-name')?.focus());
        }}
      />
      <PlantingPanel selected={selected} select={select} />
    </>
  );
}

import { memo, useCallback } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { BuildPanel } from '@house/building-controls';
import { PlantingPanel } from '@house/landscape-controls';
import { usePanelController } from '@house/panel-system';
import { useFirstRoom } from './useFirstRoom';
import { usePanelLinks } from './usePanelLinks';
interface Props {
  selected: Element | undefined;
}
const planting = <PlantingPanel />;
const focusName = (): void => document.getElementById('instance-name')?.focus();
/** Build with the planting section. Other panels can change without it. */
export const BuildFeature = memo(function BuildFeature({
  selected,
}: Props): ReactElement {
  const { dispatch } = usePanelController();
  const inspect = useCallback((): void => {
    dispatch({ type: 'open', id: 'properties' });
    requestAnimationFrame(focusName);
  }, [dispatch]);
  useFirstRoom(usePanelLinks().addRoom);
  return (
    <BuildPanel selected={selected} inspect={inspect}>
      {planting}
    </BuildPanel>
  );
});

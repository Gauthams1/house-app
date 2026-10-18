import { ArchitectureFields } from '../common/ArchitectureFields';
import { CirculationFields } from '../circulation/CirculationFields';
import { WallFinishFields } from '../finishes/WallFinishFields';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { RoomAccess } from '@house/building-controls';
import { OpeningFields } from '../openings/OpeningFields';
export function SpatialElementDetails({
  element,
}: {
  element: Element;
}): ReactElement | null {
  if (['component', 'void'].includes(element.kind))
    return <ArchitectureFields element={element} />;
  if (element.kind === 'room')
    return (
      <>
        <RoomAccess room={element} />
        <WallFinishFields element={element} />
      </>
    );
  if (element.circulation) return <CirculationFields element={element} />;
  return element.kind === 'door' || element.kind === 'window' ? (
    <OpeningFields element={element} />
  ) : null;
}

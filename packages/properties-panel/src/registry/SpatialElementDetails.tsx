import { ArchitectureFields } from '../common/ArchitectureFields';
import { CirculationFields } from '../circulation/CirculationFields';
import { WallFinishFields } from '../finishes/WallFinishFields';
import type { ReactElement } from 'react';
import type { Element, ElementKind } from '@house/editor-state';
import { RoomAccess } from '@house/building-controls';
import { OpeningFields } from '../openings/OpeningFields';

type Details = (props: { element: Element }) => ReactElement | null;

function RoomDetails({ element }: { element: Element }): ReactElement {
  return (
    <>
      <RoomAccess room={element} />
      <WallFinishFields element={element} />
    </>
  );
}

// Circulation data can sit on any hosted kind and takes precedence over opening fields.
function circulationFirst(Fallback: Details): Details {
  return function Body({ element }): ReactElement | null {
    return element.circulation ? (
      <CirculationFields element={element} />
    ) : (
      <Fallback element={element} />
    );
  };
}

const detailsByKind: Record<ElementKind, Details> = {
  component: ArchitectureFields,
  void: ArchitectureFields,
  room: RoomDetails,
  door: circulationFirst(OpeningFields),
  window: circulationFirst(OpeningFields),
  stair: CirculationFields,
  ramp: CirculationFields,
  furniture: CirculationFields,
};

export function SpatialElementDetails({
  element,
}: {
  element: Element;
}): ReactElement | null {
  const Body = detailsByKind[element.kind];
  return <Body element={element} />;
}

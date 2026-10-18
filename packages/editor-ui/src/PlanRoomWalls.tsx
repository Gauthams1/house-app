import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { walls, wallParts } from '@house/project-model';
import type { WallPart } from '@house/project-model';
function line(room: Element, part: WallPart): string {
  const end = part.start + part.length;
  const paths = {
    north: `M${String(part.start * 50)} 0H${String(end * 50)}`,
    south: `M${String(part.start * 50)} ${String(room.depth * 50)}H${String(end * 50)}`,
    west: `M0 ${String(part.start * 50)}V${String(end * 50)}`,
    east: `M${String(room.width * 50)} ${String(part.start * 50)}V${String(end * 50)}`,
  };
  return paths[part.wall];
}
export function PlanRoomWalls({
  room,
  elements,
}: {
  room: Element;
  elements: Element[];
}): ReactElement {
  if (room.wallBindings) return <></>;
  return (
    <>
      {walls
        .flatMap((wall): WallPart[] => wallParts(room, wall, elements))
        .filter((part): boolean => part.bottom === 0)
        .map((part, index): ReactElement => (
          <path key={index} className="room-wall" d={line(room, part)} />
        ))}
    </>
  );
}

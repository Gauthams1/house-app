import type { Building } from '@house/project-model';
import { Shape, Path, ExtrudeGeometry, Mesh, MeshStandardMaterial } from 'three';
import type { Element } from '@house/editor-state';
import {
  localPoint,
  worldPoint,
  clipRoomPolygon,
  openingLevel,
} from '@house/project-model';
function rectangle(points: { x: number; y: number }[]): Path {
  const path = new Path();
  points.forEach((p, n): void => {
    if (n === 0) path.moveTo(p.x, p.y);
    else path.lineTo(p.x, p.y);
  });
  path.closePath();
  return path;
}
export function slabMesh(
  room: Element,
  all: Element[],
  selected: boolean,
  building?: Building,
): Mesh {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(room.width, 0);
  shape.lineTo(room.width, room.depth);
  shape.lineTo(0, room.depth);
  shape.closePath();
  for (const e of all.filter(
    (e): boolean =>
      (!!e.circulation && openingLevel(e, building) === room.levelId) ||
      (e.kind === 'void' && e.roomId === room.id),
  ))
    addHole(shape, room, e);
  const geometry = new ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: false });
  geometry.rotateX(Math.PI / 2);
  return new Mesh(
    geometry,
    new MeshStandardMaterial({ color: selected ? 0xd4e4d0 : 0xffffff }),
  );
}
function addHole(shape: Shape, room: Element, e: Element): void {
  const corners = [
    { x: 0, y: 0 },
    { x: e.width, y: 0 },
    { x: e.width, y: e.depth + (e.circulation?.landing ?? 0) },
    { x: 0, y: e.depth + (e.circulation?.landing ?? 0) },
  ].map((p) => localPoint(room, worldPoint(e, p)));
  const clipped = clipRoomPolygon(corners, room);
  if (clipped.length < 3) return;
  shape.holes.push(rectangle(clipped.reverse()));
}

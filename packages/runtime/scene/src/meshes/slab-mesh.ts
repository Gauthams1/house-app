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
const [THIN, INTO_GROUND, DEEP] = [0.15, 0.25, 0.6];
/**
 * A floor reaches down to the walls of the storey below it, or into the ground. A thinner
 * one leaves an open joint around the house.
 */
export function slabDepth(room: Element, all: Element[], building?: Building): number {
  if (!building) return THIN;
  const height = (id = 'G'): number =>
    building.levels.find((level) => level.id === id)?.elevation ?? 0;
  const floor = height(room.levelId);
  const lower = building.levels.filter(({ elevation }) => elevation < floor);
  const below = Math.max(...lower.map(({ elevation }) => elevation));
  const tops = all
    .filter((e) => e.kind === 'room' && height(e.levelId) === below)
    .map((e) => below + (e.height ?? 2.8));
  if (tops.length === 0) return INTO_GROUND;
  return Math.min(DEEP, Math.max(THIN, floor - Math.min(...tops)));
}
export function slabMesh(room: Element, all: Element[], building?: Building): Mesh {
  const shape = slabShape(room, all, building);
  const depth = slabDepth(room, all, building);
  const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.rotateX(Math.PI / 2);
  edgeGroup(geometry);
  return new Mesh(geometry, new MeshStandardMaterial({ color: 0xffffff }));
}
/** Stairwells and voids stay open. */
function slabShape(room: Element, all: Element[], building?: Building): Shape {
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
  return shape;
}
/** The four outer sides take the second material, the sides of stairwells the first. */
function edgeGroup(geometry: ExtrudeGeometry): void {
  const [caps, sides] = geometry.groups;
  if (!caps || !sides) return;
  const outer = 4 * 6;
  geometry.clearGroups();
  geometry.addGroup(caps.start, caps.count, 0);
  geometry.addGroup(sides.start, outer, 1);
  if (sides.count > outer) geometry.addGroup(sides.start + outer, sides.count - outer, 0);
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

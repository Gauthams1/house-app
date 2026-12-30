import { isDrawn } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import { noPlaceReason, previewPiece } from '@house/editor-state';
import type { Element, LengthFormat, Piece } from '@house/editor-state';
import {
  elementCentre,
  roomOf,
  wallLength,
  wallPoint,
  walls,
} from '@house/project-model';
import type { Point } from '@house/scene';
import type { PlanView } from '../plan-camera';
import { drawnPiece, isSlip } from './drawn-piece';
import { gripOf, snapFor, toPlan } from './hand-view';
import { pieceAt, roomUnder } from './piece-at';
import type { Guide, SnapFloor, SnapMode } from './snap-lines';
/** How the piece is held at this moment. */
export interface Hold {
  at: Point;
  /** By hand, in degrees and steps of 90. */
  turned: number;
  /** By the wall it stood against when the arrow keys took over. They only move it. */
  leaning?: number | undefined;
  mode: SnapMode;
  /** Where the button went down, while the size is being drawn. */
  from?: Point | undefined;
  /** Still over the panel it was pulled out of. */
  away?: boolean | undefined;
}
export interface Scene {
  view: PlanView;
  floor: SnapFloor;
  /** Finish of a new room. */
  finish: string;
  length: LengthFormat;
}
/** The piece as the drawing shows it, and what stands in the way of setting it down. */
export interface Shown {
  piece?: Piece | undefined;
  element?: Element | undefined;
  guides: Guide[];
  problem: string;
}
export function showPiece(hand: Hand, hold: Hold, scene: Scene): Shown {
  const { at, from, mode, leaning = 0 } = hold;
  const { floor, finish, view, length } = scene;
  const pose = { at, turned: (hold.turned + leaning) % 360 };
  const around = { floor, finish, snap: snapFor(view, mode) };
  const stroke = from && isDrawn(hand) ? { from, to: at } : undefined;
  const found = stroke ? drawnPiece(hand, stroke, around) : pieceAt(hand, pose, around);
  if (!found) return { guides: [], problem: noPlaceReason(hand.tool) };
  const { element, problem } = previewPiece(floor, found.piece, length);
  const slip = stroke && isSlip(stroke) ? 'Drag a larger area to draw it.' : '';
  return { ...found, element, problem: slip || problem };
}
/** A piece starts in the room you work in, otherwise in the middle of the drawing. */
export function firstHold(hand: Hand, scene: Scene, selected?: Element): Hold {
  const { floor, view } = scene;
  const own = selected && (roomOf(selected, floor.rooms) ?? selected);
  const room = floor.rooms.find((r): boolean => r.id === own?.id);
  const { width, height } = view.size;
  const centre = room
    ? elementCentre(room)
    : toPlan(view, { x: width / 2, y: height / 2 });
  const away = hand.dragged;
  const hold = (at: Point): Hold => ({ at, turned: 0, mode: 'pointer', away });
  const host = room ?? roomUnder(centre, floor);
  const works = (at: Point): boolean => !showPiece(hand, hold(at), scene).problem;
  return hold([centre, ...(host ? alongWalls(host) : [])].find(works) ?? centre);
}
/** Places to try for a door when the wall next to the middle of the room is taken. */
function alongWalls(room: Element): Point[] {
  return walls.flatMap((wall) => {
    const start = wallPoint(room, wall, 0);
    const end = wallPoint(room, wall, wallLength(room, wall));
    return [0.5, 0.25, 0.75].map((share) => ({
      x: start.x + (end.x - start.x) * share,
      y: start.y + (end.y - start.y) * share,
    }));
  });
}
/** Moves by one step of an arrow key, from where the piece really stands. */
export function stepped(hold: Hold, by: Point, shown: Shown, floor: SnapFloor): Hold {
  const { turned, mode, leaning } = hold;
  const { element } = shown;
  const first = mode !== 'keys' && element;
  const from = first ? gripOf(element, floor) : hold.at;
  return {
    ...{ at: { x: from.x + by.x, y: from.y + by.y }, turned, mode: 'keys' },
    leaning: first ? element.rotation - turned + 360 : leaning,
  };
}

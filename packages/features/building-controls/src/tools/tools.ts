import type { Hand } from '@house/editor-react';
import { linkSize, openingWidth, partDefaults, partNames } from '@house/editor-state';
import type { PartType } from '@house/editor-state';
export type ToolId = 'room' | 'wall' | 'door' | 'window' | 'stair' | 'ramp';
export const tools: { id: ToolId; name: string }[] = [
  { id: 'room', name: 'Rooms' },
  { id: 'wall', name: 'Walls' },
  { id: 'door', name: 'Doors' },
  { id: 'window', name: 'Windows' },
  { id: 'stair', name: 'Stairs' },
  { id: 'ramp', name: 'Ramps' },
];
export interface RoomSize {
  width: number;
  depth: number;
}
/** What the tools need to know to put a piece in your hand. */
export interface ToolChoices {
  room: RoomSize;
  /** Floor that a new stair or ramp leads to. */
  to: string | undefined;
}
/** Thickness that a door or window shows while it is in hand, in metres. */
const LEAF = 0.1;
export function toolPiece(tool: ToolId, { room, to }: ToolChoices): Hand {
  if (tool === 'door' || tool === 'window')
    return { tool, width: openingWidth[tool], depth: LEAF };
  if (tool === 'stair' || tool === 'ramp') return { tool, ...linkSize[tool], to };
  return { tool, ...room };
}
export const partTypes = Object.keys(partNames) as PartType[];
export function partPiece(item: PartType): Hand {
  const { width, depth } = partDefaults[item];
  return { tool: 'component', item, width, depth };
}

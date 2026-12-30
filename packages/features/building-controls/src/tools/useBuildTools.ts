import { useState } from 'react';
import {
  changeHand,
  chooseTool,
  handSource,
  partInHand,
  putAway,
  useChosenPiece,
  useHand,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import type { Hand, HandSource } from '@house/editor-react';
import type { PartType } from '@house/editor-state';
import type { BuildingLevel } from '@house/project-model';
import { linkedFloors } from './linked-floors';
import { toolPiece, tools } from './tools';
import type { RoomSize, ToolId } from './tools';
export interface BuildTools {
  /** The tool whose fields are shown. Its piece is in hand, or one click away. */
  chosen: ToolId | undefined;
  hand: Hand | null;
  part: PartType | undefined;
  room: RoomSize;
  resize: (change: Partial<RoomSize>) => void;
  /** Floors that a stair or ramp can lead to, and the one it leads to. */
  floors: BuildingLevel[];
  to: string | undefined;
  /** False when there is nothing to set down yet: no wall for a door, only one floor. */
  usable: (tool: ToolId) => boolean;
  /** What pressing a tool does, or dragging it onto the drawing. */
  source: (tool: ToolId) => Partial<HandSource>;
}
export function useBuildTools(): BuildTools {
  const hand = useHand();
  const last = useChosenPiece();
  const part = hand ? partInHand(hand) : undefined;
  const chosen = part ? undefined : tools.find((t) => t.id === last?.tool)?.id;
  const size = useRoomSize(last);
  const { hasRooms, ...links } = useFloor(last);
  const usable = (tool: ToolId): boolean => {
    if (tool === 'door' || tool === 'window') return hasRooms;
    return tool === 'room' || (tool !== 'wall' && links.floors.length > 0);
  };
  const source = (tool: ToolId): Partial<HandSource> => {
    const piece = toolPiece(tool, { room: size.room, to: links.to });
    const pressed = chosen === tool;
    if (usable(tool)) return handSource(() => piece, pressed && !!hand);
    return {
      onClick: (): void => {
        if (pressed) putAway();
        else chooseTool(piece);
      },
    };
  };
  return { chosen, hand, part, usable, source, ...size, ...links };
}
/** What the current floor offers to the tools. */
function useFloor(
  last: Hand | null,
): Pick<BuildTools, 'floors' | 'to'> & { hasRooms: boolean } {
  const { elements, building, activeLevel } = useWorkspace();
  const floors = linkedFloors(building, activeLevel);
  return {
    floors,
    to: (floors.find((l) => l.id === last?.to) ?? floors[0])?.id,
    hasRooms: elements.some(
      (e) => e.kind === 'room' && (!building || (e.levelId ?? 'G') === activeLevel),
    ),
  };
}
/** The size of the next room. It starts as the size that you set in Settings. */
function useRoomSize(last: Hand | null): Pick<BuildTools, 'room' | 'resize'> {
  const { defaultWidth, defaultDepth } = usePreferences();
  const [size, setSize] = useState<Partial<RoomSize>>({});
  const own = last?.tool === 'room' ? last : size;
  const room = { width: own.width ?? defaultWidth, depth: own.depth ?? defaultDepth };
  return {
    room,
    resize: (change): void => {
      setSize({ ...room, ...change });
      changeHand(change);
    },
  };
}

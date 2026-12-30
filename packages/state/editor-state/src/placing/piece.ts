import type { PartType, Wall } from '@house/project-model';
import type { WorkspaceState } from '../workspace-types';
/** Top left corner and size in metres. */
interface Rect {
  x: number;
  y: number;
  width: number;
  depth: number;
}
/** Something to set down, with the place it belongs in. Lengths are in metres. */
export type Piece =
  | (Rect & { kind: 'room'; material: string })
  | {
      kind: 'door' | 'window';
      roomId: string;
      wall: Wall;
      /** Distance from the wall's start, seen from the room. */
      offset: number;
      width: number;
    }
  | (Rect & {
      kind: 'stair' | 'ramp';
      rotation: number;
      /** Floor it leads to. */ to: string;
    })
  | (Rect & { kind: 'part'; type: PartType; rotation: number })
  | (Rect & { kind: 'void'; roomId: string })
  /** An item from the library, by its centre. */
  | { kind: 'object'; assetId: string; x: number; y: number; rotation: number };
export type PieceOf<K extends Piece['kind']> = Extract<Piece, { kind: K }>;
/** The floor a piece is set down on. */
export type Place = Pick<WorkspaceState, 'elements' | 'building' | 'activeLevel'>;

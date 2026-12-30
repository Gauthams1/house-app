import type { ReactElement } from 'react';
import type { FloorFinish } from './floor-finish';
export interface Hatch {
  /** Repeat in metres. */
  width: number;
  height: number;
  /** Joints in drawing units, 50 per metre. */
  lines: string;
}
/** Hatches at true size: boards 180 mm wide, tiles 600 mm, slabs 900 × 600 mm. */
export const hatches: Record<FloorFinish, Hatch> = {
  timber: { width: 1.8, height: 0.36, lines: 'M0 0H90M0 9H90M20 0V9M65 9V18' },
  tile: { width: 0.6, height: 0.6, lines: 'M0 0H30M0 0V30' },
  stone: { width: 0.9, height: 1.2, lines: 'M0 0H45M0 30H45M0 0V30M22.5 30V60' },
  paving: { width: 0.4, height: 0.4, lines: 'M0 0H20M0 10H20M0 0V10M10 10V20' },
  gravel: {
    width: 0.6,
    height: 0.6,
    lines: 'M4 5h1M17 3h1M11 14h1M25 12h1M6 23h1M20 24h1',
  },
  grass: {
    width: 1.6,
    height: 1.6,
    lines:
      'M12 16l2 -5M16 16l1 -6M20 16l0 -5M52 40l2 -5M56 40l1 -6M60 40l0 -5M20 66l2 -5M24 66l1 -6M28 66l0 -5',
  },
  concrete: { width: 1, height: 1, lines: '' },
  glass: { width: 1, height: 1, lines: '' },
  plain: { width: 1, height: 1, lines: '' },
};
export function hatchId(prefix: string, finish: FloorFinish): string {
  return `${prefix}hatch-${finish}`;
}
export function FloorPatterns({ prefix }: { prefix: string }): ReactElement {
  return (
    <defs>
      {(Object.entries(hatches) as [FloorFinish, Hatch][]).map(([finish, h]) => (
        <pattern
          key={finish}
          id={hatchId(prefix, finish)}
          className={`hatch hatch-${finish}`}
          width={h.width * 50}
          height={h.height * 50}
          patternUnits="userSpaceOnUse"
        >
          <rect width={h.width * 50} height={h.height * 50} />
          {h.lines && <path d={h.lines} />}
        </pattern>
      ))}
    </defs>
  );
}

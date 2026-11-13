import type { ModelElement } from '../element-schema';
import type { ProjectFile } from '../project-file';
import { isExplicitWall } from '../topology/geometry';
import { wallQuantities } from '../wall-quantities';
import type { WallQuantity } from '../wall-quantities';
import { area, ratio } from './metrics-basis';
export interface LevelGlazing {
  levelId: string;
  externalWallAreaM2: number;
  glazedAreaM2: number;
  ratio: number | null;
}
export interface GlazingMetrics {
  derived: boolean;
  reason: string | null;
  aboveGroundRatio: number | null;
  levels: LevelGlazing[];
}
const underived = (reason: string): GlazingMetrics => ({
  derived: false,
  reason,
  aboveGroundRatio: null,
  levels: [],
});
function windowOn(wall: WallQuantity, w: ModelElement): boolean {
  const o = w.opening;
  return (
    !!o &&
    o.roomId === wall.owner &&
    o.wall === wall.wall &&
    o.offset >= wall.start - 1e-6 &&
    o.offset < wall.start + wall.length - 1e-6
  );
}
function glazedArea(wall: WallQuantity, windows: ModelElement[]): number {
  if (wall.exterior === 'glass') return wall.length * wall.height;
  return windows
    .filter((w): boolean => windowOn(wall, w))
    .reduce((sum, w): number => sum + w.width * (w.opening?.height ?? 0), 0);
}
function levelGlazing(
  levelId: string,
  walls: WallQuantity[],
  windows: ModelElement[],
): { row: LevelGlazing; external: number; glazed: number } {
  const own = walls.filter((q): boolean => q.levelId === levelId);
  const external = own.reduce((sum, q): number => sum + q.length * q.height, 0);
  const glazed = own.reduce((sum, q): number => sum + glazedArea(q, windows), 0);
  return {
    row: {
      levelId,
      externalWallAreaM2: area(external),
      glazedAreaM2: area(glazed),
      ratio: external > 0 ? ratio(Math.min(1, glazed / external)) : null,
    },
    external,
    glazed,
  };
}
export function glazingMetrics(file: ProjectFile): GlazingMetrics {
  if (!file.building) return underived('No building is set up.');
  if (file.elements.some(isExplicitWall))
    return underived('Explicit wall topology is present; glazing is not derived.');
  const walls = wallQuantities(file).filter((q): boolean => q.peers.length === 0);
  const windows = file.elements.filter((e): boolean => e.kind === 'window');
  const rows = file.building.levels.map((l) => ({
    kind: l.kind,
    ...levelGlazing(l.id, walls, windows),
  }));
  const above = rows.filter((r): boolean => r.kind !== 'basement');
  const external = above.reduce((sum, r): number => sum + r.external, 0);
  const glazed = above.reduce((sum, r): number => sum + r.glazed, 0);
  return {
    derived: true,
    reason: null,
    aboveGroundRatio: external > 0 ? ratio(Math.min(1, glazed / external)) : null,
    levels: rows.map((r): LevelGlazing => r.row),
  };
}

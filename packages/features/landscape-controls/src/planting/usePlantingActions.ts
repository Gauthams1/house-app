import { useBuildingCommand, useWorkspace } from '@house/editor-react';
import type { AssetRecord, ModelElement } from '@house/project-model';
import type { Point } from '../scatter/scatter';
import { groundLevelId, moveCommand, placeCommands, removeCommand } from './plants';
import { planScatter } from './scatter-plan';
import type { ScatterSettings } from './scatter-plan';

export interface PlantingActions {
  /** Place one plant; returns the rejection reason, or '' when it was applied. */
  place: (asset: AssetRecord, at: Point) => string;
  /** Scatter as one Undo entry; returns the rejection reason or ''. */
  scatter: (asset: AssetRecord, settings: ScatterSettings) => string;
  move: (plant: ModelElement, to: Partial<Point>) => string;
  remove: (plant: ModelElement) => string;
}

/** Every planting edit goes through the building command pipeline (one gesture, one Undo). */
export function usePlantingActions(): PlantingActions {
  const { building, elements } = useWorkspace();
  const command = useBuildingCommand();
  const level = groundLevelId(building?.levels ?? []);
  const batch = (asset: AssetRecord, points: Point[]): string =>
    points.length === 0
      ? 'No room for a plant here: widen the area or lower the spacing.'
      : command(
          { type: 'batch', commands: placeCommands(elements, asset, level, points) },
          true,
        );
  return {
    place: (asset, at): string => batch(asset, [at]),
    scatter: (asset, settings): string =>
      building ? batch(asset, planScatter(building, elements, asset, settings)) : '',
    move: (plant, to): string => command(moveCommand(plant, to), true),
    remove: (plant): string => command(removeCommand(plant), true),
  };
}

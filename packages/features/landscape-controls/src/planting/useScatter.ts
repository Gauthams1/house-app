import { useBuildingCommand, useWorkspace } from '@house/editor-react';
import { shortAssetName } from '@house/editor-state';
import type { AssetRecord } from '@house/editor-state';
import { groundLevelId, placeCommands } from './plants';
import { planScatter } from './scatter-plan';
import type { ScatterSettings } from './scatter-plan';
export interface Scattered {
  /** What was planted, or why nothing was. */
  text: string;
  refused: boolean;
}
/** Plants all of them in one step, so that one undo takes them all away. */
export function useScatter(): (
  asset: AssetRecord,
  settings: ScatterSettings,
) => Scattered {
  const { building, elements } = useWorkspace();
  const command = useBuildingCommand();
  return (asset, settings) => {
    const points = building ? planScatter(building, elements, asset, settings) : [];
    if (!building || !points.length)
      return {
        text: 'There is no free ground on the plot for this plant.',
        refused: true,
      };
    const commands = placeCommands(elements, asset, groundLevelId(building), points);
    const reason = command({ type: 'batch', commands }, true);
    const done = `${String(points.length)} of ${String(settings.count)} placed: ${shortAssetName(asset.name)}.`;
    return { text: reason || done, refused: !!reason };
  };
}

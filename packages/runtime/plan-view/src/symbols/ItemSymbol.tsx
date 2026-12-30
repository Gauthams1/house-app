import { memo } from 'react';
import type { ReactElement } from 'react';
import type { AssetRecord, Element } from '@house/editor-state';
import { objectShadow, plantShadow } from '../geometry/shadow';
import { UNITS } from '../plan-camera';
import { SymbolShape } from '../shapes/SymbolShape';
import { isPlant } from './symbol-kind';
interface Props {
  asset: AssetRecord;
  /** Lays it on a grid of one metre that starts at its corner, so you can read its size. */
  grid?: boolean | undefined;
}
/** One catalogue item, drawn as it looks in a plan. */
export const ItemSymbol = memo(function ItemSymbol({
  asset,
  grid = false,
}: Props): ReactElement {
  const { id, name, width, depth } = asset;
  const side = Math.max(width, depth) * (grid ? 1.4 : 1.06) * UNITS;
  const element: Element = {
    ...{ id, name, width, depth, assetId: id, material: 'stone' },
    ...{ kind: 'furniture', x: 0, y: 0, rotation: 0 },
  };
  return (
    <svg
      className="plan item-symbol"
      viewBox={[-side / 2, -side / 2, side, side].map((n) => n.toFixed(1)).join(' ')}
      aria-hidden="true"
    >
      {grid && <path className="metres" d={metreGrid(asset, side / UNITS)} />}
      {grid && (
        <path
          className="shade"
          d={isPlant(element) ? plantShadow(element) : objectShadow(element)}
        />
      )}
      <g className={isPlant(element) ? 'plant' : undefined}>
        <SymbolShape element={element} />
      </g>
    </svg>
  );
});
/** Lines one metre apart through the corner of the footprint, over a square of `side` metres. */
export function metreGrid(
  { width, depth }: Pick<AssetRecord, 'width' | 'depth'>,
  side: number,
): string {
  const [low, high] = [-side / 2, side / 2];
  const unit = (metres: number): string => (metres * UNITS).toFixed(1);
  const through = (corner: number): string[] => {
    const first = Math.ceil(low - corner);
    const count = Math.floor(high - corner) - first + 1;
    return Array.from({ length: count }, (_, i) => unit(corner + first + i));
  };
  const range = `${unit(low)} `;
  return [
    ...through(-width / 2).map((x) => `M${x} ${range}V${unit(high)}`),
    ...through(-depth / 2).map((y) => `M${range}${y}H${unit(high)}`),
  ].join('');
}

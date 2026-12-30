import type { ReactElement } from 'react';
import type { HouseScene } from './house-scene';
import { sizeInMetres } from './model-size';
import { project, round } from './projection';
interface Props {
  /** Metres from west to east, and from north to south. */
  width?: number | undefined;
  depth?: number | undefined;
  /** A place where a new house can go: dashed, because there is no plot yet, with a plus. */
  add?: boolean;
}
/** The outline of a plot with no house on it, sized in metres like <HouseModel>. */
export function EmptyPlot({ width = 24, depth = 20, add = false }: Props): ReactElement {
  const at = (x: number, y: number): string => {
    const point = project({ x, y }, 0);
    return `${round(point.x)} ${round(point.y)}`;
  };
  const right = project({ x: width, y: depth }, 0).x;
  const box: HouseScene['viewBox'] = [
    -0.3,
    -width / 2 - 0.3,
    right + 0.6,
    (width + depth) / 2 + 0.6,
  ];
  const [x, y, arm] = [width / 2, depth / 2, 1.4];
  return (
    <svg
      className="empty-plot"
      viewBox={box.map(round).join(' ')}
      style={sizeInMetres(box)}
      aria-hidden="true"
    >
      <path
        className={add ? 'plot-free' : undefined}
        d={`M${at(0, 0)}L${at(width, 0)}L${at(width, depth)}L${at(0, depth)}z`}
      />
      {add && (
        <path
          d={`M${at(x - arm, y - arm)}L${at(x + arm, y + arm)}M${at(x - arm, y + arm)}L${at(x + arm, y - arm)}`}
        />
      )}
    </svg>
  );
}

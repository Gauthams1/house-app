import type { ReactElement } from 'react';
import { plotBox, sizeInMetres, usualPlot } from './model-size';
import type { PlotSize } from './model-size';
import { project, round } from './projection';
interface Props extends PlotSize {
  /** A place where a new house can go: dashed, because there is no plot yet, with a plus. */
  add?: boolean;
}
/** The outline of a plot with no house on it, sized in metres like <HouseModel>. */
export function EmptyPlot({ add = false, ...plot }: Props): ReactElement {
  const { width = usualPlot.width, depth = usualPlot.depth } = plot;
  const at = (x: number, y: number): string => {
    const point = project({ x, y }, 0);
    return `${round(point.x)} ${round(point.y)}`;
  };
  const box = plotBox({ width, depth });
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

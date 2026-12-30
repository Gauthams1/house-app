import type { CSSProperties, ReactElement } from 'react';
interface Props {
  /** Ground the house covers, in metres. */
  house: { width: number; depth: number };
  /** Pixels for a metre. */
  scale: number;
  current: boolean;
  style?: CSSProperties | undefined;
}
const ACROSS = Math.cos(Math.PI / 6);
/** A floor with no rooms yet: the edge of its plate, blue when it is the current one. */
export function PlateOutline({ house, scale, current, style }: Props): ReactElement {
  const at = (x: number, y: number): string => {
    const [right, down] = [(x + y) * ACROSS, (y - x + house.width) / 2];
    return `${(right * scale).toFixed(1)} ${(down * scale).toFixed(1)}`;
  };
  const { width, depth } = house;
  const corners = [at(0, 0), at(width, 0), at(width, depth), at(0, depth)];
  return (
    <svg
      className="plate-outline"
      data-current={current}
      width={(width + depth) * ACROSS * scale}
      height={((width + depth) / 2) * scale}
      style={style}
      aria-hidden="true"
    >
      <path d={`M${corners.join('L')}Z`} />
    </svg>
  );
}

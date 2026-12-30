import type { CSSProperties } from 'react';
import type { HouseScene } from './house-scene';
/**
 * One em to a metre: drawings that share a font size share a scale. A stylesheet can read
 * the size from --model-width and --model-height to fit a drawing into a box.
 */
export function sizeInMetres([, , width, height]: HouseScene['viewBox']): CSSProperties {
  const [wide, high] = [width.toFixed(2), height.toFixed(2)];
  return {
    ...{ '--model-width': wide, '--model-height': high },
    width: `${wide}em`,
    height: `${high}em`,
  };
}

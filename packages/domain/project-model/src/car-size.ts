import { assetCatalog, modelHeight } from '@house/asset-catalog';
import type { ModelElement } from './element-schema';
/** The sizes, width and depth, that Home gave a car before its cars had their real ones. */
const former = [
  [2, 4.8],
  [2.03, 5.21],
  [2.04, 4.92],
  [2.075, 4.717],
  [2.08, 4.975],
  [2.09, 4.92],
  [2.1, 4.57],
  [2.21, 4.99],
  [2.3, 4.99],
];
const TOLERANCE = 0.0005;
const near = (a: number, b: number): boolean => Math.abs(a - b) < TOLERANCE;
const cars = new Map(
  assetCatalog
    .filter(({ id }): boolean => id.startsWith('CAR-'))
    .map((car): [string, typeof car] => [car.id, car]),
);
/** A car of an older project in its real size. One that somebody resized stays as it is. */
export function withRealCarSize(e: ModelElement): ModelElement {
  const car = cars.get(e.assetId ?? '');
  if (!car || !former.some(([w = 0, d = 0]) => near(w, e.width) && near(d, e.depth)))
    return e;
  const { id, width, depth } = car;
  return { ...e, width, depth, height: modelHeight(id, width) };
}

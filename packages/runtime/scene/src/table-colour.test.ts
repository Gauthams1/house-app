import { expect, it } from 'vitest';
import { Color, Matrix3, Vector3 } from 'three';
import { lightFor } from './table-colour';
/** The film curve of the renderer, as three.js writes it for the graphics card. */
function film(light: Color, exposure: number): Vector3 {
  const into = new Matrix3().set(
    0.59719,
    0.35458,
    0.04823,
    0.076,
    0.90834,
    0.01566,
    0.0284,
    0.13383,
    0.83777,
  );
  const out = new Matrix3().set(
    1.60475,
    -0.53108,
    -0.07367,
    -0.10208,
    1.10813,
    -0.00605,
    -0.00327,
    -0.07276,
    1.07602,
  );
  const curve = (v: number): number =>
    (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
  const v = new Vector3(light.r, light.g, light.b)
    .multiplyScalar(exposure / 0.6)
    .applyMatrix3(into);
  return new Vector3(curve(v.x), curve(v.y), curve(v.z)).applyMatrix3(out);
}
it('shows the table in the colour of the theme at every exposure', () => {
  for (const table of [new Color('rgb(197,201,198)'), new Color('rgb(19,22,22)')])
    for (const exposure of [0.25, 1, 4]) {
      const shown = film(lightFor(table, exposure), exposure);
      expect(shown.x).toBeCloseTo(table.r, 4);
      expect(shown.y).toBeCloseTo(table.g, 4);
      expect(shown.z).toBeCloseTo(table.b, 4);
    }
});

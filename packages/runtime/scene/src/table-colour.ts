import { Color, Matrix3, Vector3 } from 'three';
// The picture ends in the film curve of the renderer (ACES). To show a colour of the
// theme as it is, the scene must hold the light that the curve turns into that colour.
// prettier-ignore
const INTO_FILM = [
  0.59719, 0.35458, 0.04823,
  0.076, 0.90834, 0.01566,
  0.0284, 0.13383, 0.83777,
];
// prettier-ignore
const OUT_OF_FILM = [
  1.60475, -0.53108, -0.07367,
  -0.10208, 1.10813, -0.00605,
  -0.00327, -0.07276, 1.07602,
];
const back = (rows: number[]): Matrix3 =>
  new Matrix3().fromArray(rows).transpose().invert();
const FROM_FILM = back(OUT_OF_FILM);
const FROM_LIGHT = back(INTO_FILM);
/** Fixed factor of the renderer in front of the curve. */
const SCALE = 0.6;
/** Light that shows as `shown` at this exposure. */
export function lightFor(shown: Color, exposure: number): Color {
  const film = new Vector3(shown.r, shown.g, shown.b).applyMatrix3(FROM_FILM);
  const light = new Vector3(uncurve(film.x), uncurve(film.y), uncurve(film.z))
    .applyMatrix3(FROM_LIGHT)
    .multiplyScalar(SCALE / exposure);
  return new Color(light.x, light.y, light.z);
}
/** Solves (v (v + 0.0245786) - 0.000090537) / (v (0.983729 v + 0.432951) + 0.238081) = y. */
function uncurve(y: number): number {
  const a = 0.983729 * y - 1,
    b = 0.432951 * y - 0.0245786,
    c = 0.238081 * y + 0.000090537;
  return (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}
export interface ThemeColours {
  table: Color;
  /** Fill and line of the thing you work on. */
  foam: Color;
  line: Color;
}
/** The canvas carries the colours of the theme as background, border and text colour. */
export function themeColours(canvas: HTMLElement): ThemeColours {
  const style = getComputedStyle(canvas);
  return {
    table: new Color(style.backgroundColor),
    foam: new Color(style.borderTopColor),
    line: new Color(style.color),
  };
}

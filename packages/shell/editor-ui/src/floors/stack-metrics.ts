/** Height of one floor of the model with its plate, in metres. */
const FLOOR = 1.6;
/** Plate below a floor, and the room around the drawing, in metres. */
const PLATE = 0.4;
const MARGIN = 0.3;
/** Width and height of a drawing of the house, in metres. */
export interface ModelSize {
  width: number;
  height: number;
}
export interface StackSizes {
  /** Pixels for a metre. */
  scale: number;
  /** From one floor to the next, in metres. Floors that lie on each other are 1.6 apart. */
  step: number;
  /** Everything together, in pixels. */
  height: number;
  /** Height of a floor's button, and the bottom of each from the lowest floor up. */
  strip: number;
  bottoms: number[];
  /** Where the floors themselves lie, for the outline of an empty one. */
  bases: number[];
}
interface Pile {
  floors: number;
  /** The model without air between its floors, in metres. */
  model: ModelSize;
  /** Room for the drawing beside the names, in pixels. */
  width: number;
  windowHeight: number;
}
const between = (low: number, value: number, high: number): number =>
  Math.max(low, Math.min(high, value));
/** Beside the drawing the names of the floors keep 124 px. */
export function drawingWidth(trayWidth: number): number {
  return between(96, trayWidth - 124, 210);
}
/**
 * Lifts the floors so far apart that each shows most of its rooms: 62% of the depth of a
 * floor, less when the pile would be too high for the window, but never under 36 px.
 */
export function stackSizes({ floors, model, width, windowHeight }: Pile): StackSizes {
  const scale = width / model.width;
  const deep = model.height - 2 * MARGIN - floors * FLOOR;
  const most = between(150, windowHeight * 0.3, 250) / scale;
  const least = Math.max(36 / scale, FLOOR);
  const room = (most - deep - FLOOR - MARGIN) / Math.max(1, floors - 1);
  const step = floors > 1 ? between(least, room, Math.max(least, deep * 0.62)) : FLOOR;
  const middle = MARGIN + (deep + FLOOR) / 2;
  const strip = floors > 1 ? step : Math.max(deep + FLOOR, 40 / scale);
  const bases = Array.from({ length: floors }, (_, i) => i * step);
  return {
    scale,
    step,
    height: (model.height + (floors - 1) * (step - FLOOR)) * scale,
    strip: strip * scale,
    bottoms: bases.map((base) => Math.max(0, middle + base - strip / 2) * scale),
    bases: bases.map((base) => (MARGIN + PLATE + base) * scale),
  };
}

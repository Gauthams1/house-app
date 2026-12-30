/** Line weights in millimetres, heaviest first. */
export interface Pens {
  /** The frame, and the outline of everything cut through. Cut walls are solid black. */
  cut: number;
  /** Doors, windows, the plot and the ticks of dimensions. */
  opening: number;
  /** Outlines of furniture, fixtures and stairs, with their arrows. */
  object: number;
  /** Lines on top of an object, door swings, dimension lines. */
  fine: number;
  /** Floor finishes: a tone, never a line you read. */
  hatch: number;
}
/** The thinnest line a laser printer draws without gaps. */
const HAIRLINE = 0.05;
/** With more than this, windows and furniture close up; joints even sooner. */
const HEAVIEST = 1;
const HEAVIEST_HATCH = 0.13;
/** Every pen is the next one in a set of drawing pens: 0.35, 0.25, 0.18, 0.13, 0.09 mm. */
export function pensFor(lineWeight: number): Pens {
  const pen = (step: number): number => {
    const width = Math.min(lineWeight, HEAVIEST) * Math.SQRT1_2 ** step;
    return Math.max(HAIRLINE, Math.round(width * 100) / 100);
  };
  return {
    cut: lineWeight,
    opening: pen(1),
    object: pen(2),
    fine: pen(3),
    hatch: Math.min(HEAVIEST_HATCH, pen(4)),
  };
}
export const BLACK = '#000';
export const WHITE = '#fff';
/** How a shape is drawn on paper. Without a pen it has no outline. */
export interface Look {
  fill: string;
  pen?: keyof Pens | undefined;
  /** Lengths of dashes and gaps in millimetres. */
  dash?: string;
  hidden?: boolean;
}
const DASHED = '1.8 1';
const PROPERTY_LINE = '9 1.2 1 1.2';
/**
 * The paper counterpart of `styles/house.css`: the same class names, other pens. A rule
 * counts when a shape has all its classes, and later rules win.
 */
const rules: [classes: string, look: Partial<Look>][] = [
  ['floor', { fill: WHITE }],
  ['shade', { hidden: true }],
  ['sweep', { hidden: true }],
  ['hit', { hidden: true }],
  ['solid', { fill: BLACK }],
  ['cut', { fill: BLACK }],
  ['low', { fill: WHITE, pen: 'opening' }],
  ['frame', { fill: WHITE, pen: 'opening' }],
  ['pane', { pen: 'fine' }],
  ['leaf', { pen: 'opening' }],
  ['swing', { pen: 'fine' }],
  ['body', { fill: WHITE, pen: 'object' }],
  ['below', { fill: WHITE, pen: 'object' }],
  ['gate', { fill: WHITE, pen: 'object' }],
  ['detail', { pen: 'fine' }],
  ['direction', { pen: 'object' }],
  ['landing', { pen: 'fine', dash: DASHED }],
  ['surface', { fill: WHITE, pen: 'fine' }],
  ['opening', { fill: WHITE, pen: 'object', dash: DASHED }],
  ['cross', { pen: 'fine' }],
  ['property', { pen: 'opening', dash: PROPERTY_LINE }],
  ['setback', { pen: 'fine', dash: DASHED }],
  ['plant body', { pen: 'fine' }],
  // The garden wall is cut too, but the house stays the darkest thing on the sheet.
  ['type-boundary cut', { fill: WHITE, pen: 'object' }],
  ['type-retaining cut', { fill: WHITE, pen: 'object' }],
  // Above the cut: dashed, and what lies below shows through.
  ['above', { fill: 'none', pen: 'fine', dash: DASHED }],
  ['layer-overhead body', { fill: 'none', pen: 'fine', dash: DASHED }],
  ['layer-overhead detail', { dash: DASHED }],
  ['layer-overhead type-light', { dash: '' }],
  // The roof hides them in a floor plan, as on the screen.
  ['layer-overhead type-solar', { hidden: true }],
  ['layer-overhead type-parapet', { hidden: true }],
];
const known = new Map<string, Look>();
export function lookOf(roles: string[]): Look {
  const name = roles.join(' ');
  const look = known.get(name) ?? cascade(roles);
  known.set(name, look);
  return look;
}
function cascade(roles: string[]): Look {
  return rules
    .filter(([classes]) => classes.split(' ').every((c) => roles.includes(c)))
    .reduce<Look>((look, [, own]) => ({ ...look, ...own }), { fill: 'none' });
}

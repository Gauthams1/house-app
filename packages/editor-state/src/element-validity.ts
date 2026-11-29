import type { Element } from './workspace-data';
export type LengthFormat = (metres: number) => string;
type Kind = 'offset' | 'size' | 'angle';
const metres: LengthFormat = (value) => `${String(value)} m`;
function dimensionLimit(e: Element): number {
  return ['component', 'ramp'].includes(e.kind) ? 200 : 20;
}
function quantities(e: Element): [string, number, Kind][] {
  return [
    ['X position', e.x, 'offset'],
    ['Y position', e.y, 'offset'],
    ['Width', e.width, 'size'],
    ['Depth', e.depth, 'size'],
    ['Rotation', e.rotation, 'angle'],
  ];
}
type Check = (
  label: string,
  value: number,
  limit: number,
  format: LengthFormat,
) => string;
// Adding a quantity kind without a check here fails to compile.
const checks: Record<Kind, Check> = {
  size: (label, value, limit, format) => {
    if (value <= 0) return `${label} must be greater than ${format(0)}.`;
    return value > limit ? `${label} can be at most ${format(limit)}.` : '';
  },
  offset: (label, value, _limit, format) =>
    Math.abs(value) > 100
      ? `${label} must stay within ±${format(100)} of the origin.`
      : '',
  angle: () => '',
};
function quantityReason(
  [label, value, kind]: [string, number, Kind],
  limit: number,
  format: LengthFormat,
): string {
  if (!Number.isFinite(value)) return `${label} needs a finite number.`;
  return checks[kind](label, value, limit, format);
}
/** Empty when the element is acceptable, otherwise the first reason it is not. */
export function invalidElementReason(
  element: Element,
  format: LengthFormat = metres,
): string {
  if (element.name.trim().length === 0) return 'Enter a name.';
  if (element.name.length > 120) return 'Names can be at most 120 characters.';
  const limit = dimensionLimit(element);
  for (const quantity of quantities(element)) {
    const reason = quantityReason(quantity, limit, format);
    if (reason) return reason;
  }
  return '';
}
export function validElement(element: Element): boolean {
  return invalidElementReason(element) === '';
}

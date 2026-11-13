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
function quantityReason(
  [label, value, kind]: [string, number, Kind],
  limit: number,
  format: LengthFormat,
): string {
  if (!Number.isFinite(value)) return `${label} needs a finite number.`;
  if (kind === 'size' && value <= 0) return `${label} must be greater than ${format(0)}.`;
  if (kind === 'size' && value > limit)
    return `${label} can be at most ${format(limit)}.`;
  if (kind === 'offset' && Math.abs(value) > 100)
    return `${label} must stay within ±${format(100)} of the origin.`;
  return '';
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

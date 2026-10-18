import type { PanelLayout, PanelSide } from '../contracts/panels';
export const railWidth = 64;
export const minimumCanvas = 480;
export function isOverlay(layout: PanelLayout, side: PanelSide, width: number): boolean {
  return width >= 1180 && !layout.pinned[side];
}
export function maximumWidth(
  layout: PanelLayout,
  side: PanelSide,
  width: number,
): number {
  const budget = width - 2 * railWidth - minimumCanvas;
  const other = side === 'left' ? 'right' : 'left';
  const both =
    layout[side] && layout[other] && layout.pinned[side] && layout.pinned[other];
  const allocation = width >= 1180 && both ? budget / 2 : budget;
  return Math.max(220, Math.min(400, allocation));
}
export function panelVisible(
  layout: PanelLayout,
  side: PanelSide,
  width: number,
  active: PanelSide | null,
): boolean {
  return Boolean(layout[side]) && (width >= 1180 || active === side);
}

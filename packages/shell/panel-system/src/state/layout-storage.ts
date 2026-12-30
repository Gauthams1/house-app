import { z } from 'zod';
import type { PanelDefinition, TrayLayout } from '../contracts/panels';
import { trayWidth } from '../layout/tray-metrics';
import { defaultLayout, sides } from './tray-layout';
export const layoutStorageKey = 'house-panel-layout-v2';
const tray = z.object({
  tabs: z.array(z.string()).min(1),
  active: z.string(),
  width: z.number().min(trayWidth.least).max(trayWidth.most),
  mode: z.enum(['dock', 'float', 'hidden']),
});
const schema = z.object({
  version: z.literal(2),
  left: tray,
  right: tray,
  open: z.enum(sides).nullable(),
});
/** The stored trays, or the usual ones when they are damaged, older or miss a panel. */
export function parseLayout(raw: string | null, panels: PanelDefinition[]): TrayLayout {
  try {
    const layout = schema.parse(JSON.parse(raw ?? 'null'));
    return holdsAll(layout, panels) ? layout : defaultLayout(panels);
  } catch {
    return defaultLayout(panels);
  }
}
function holdsAll(layout: TrayLayout, panels: PanelDefinition[]): boolean {
  const tabs = sides.flatMap((side) => layout[side].tabs);
  return (
    tabs.length === panels.length &&
    panels.every((p) => tabs.includes(p.id)) &&
    sides.every((side) => layout[side].tabs.includes(layout[side].active))
  );
}
export function readLayout(panels: PanelDefinition[]): TrayLayout {
  try {
    return parseLayout(localStorage.getItem(layoutStorageKey), panels);
  } catch {
    return defaultLayout(panels);
  }
}
/** Keeps the trays on this device. Returns what to say when that is not possible. */
export function saveLayout(layout: TrayLayout): string {
  try {
    localStorage.setItem(layoutStorageKey, JSON.stringify(layout));
    return '';
  } catch {
    return "The trays can't be kept for next time. Your model isn't affected.";
  }
}

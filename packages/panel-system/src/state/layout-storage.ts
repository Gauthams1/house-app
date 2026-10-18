import { z } from 'zod';
import type { PanelDefinition, PanelLayout } from '../contracts/panels';
import { defaultLayout } from './default-layout';
export const layoutStorageKey = 'house-panel-layout-v1';
const side = z.enum(['left', 'right']);
const width = z.number().min(220).max(400);
const schema = z.object({
  version: z.literal(1),
  left: z.string().nullable(),
  right: z.string().nullable(),
  widths: z.object({ left: width, right: width }),
  pinned: z.object({ left: z.boolean(), right: z.boolean() }),
  placement: z.record(z.string(), side),
});
export function parseLayout(raw: string | null, panels: PanelDefinition[]): PanelLayout {
  try {
    const value = schema.parse(JSON.parse(raw ?? 'null'));
    if (!matchesRegistry(value, panels)) return defaultLayout(panels);
    return value;
  } catch {
    return defaultLayout(panels);
  }
}
function matchesRegistry(value: PanelLayout, panels: PanelDefinition[]): boolean {
  return (
    Object.keys(value.placement).length === panels.length &&
    panels.every((p) => value.placement[p.id] !== undefined) &&
    (['left', 'right'] as const).every(
      (edge) => value[edge] === null || value.placement[value[edge]] === edge,
    )
  );
}
export function readLayout(panels: PanelDefinition[]): PanelLayout {
  try {
    return parseLayout(localStorage.getItem(layoutStorageKey), panels);
  } catch {
    return defaultLayout(panels);
  }
}
export function saveLayout(layout: PanelLayout): string {
  try {
    localStorage.setItem(layoutStorageKey, JSON.stringify(layout));
    return '';
  } catch {
    return 'Panel layout could not be saved. Your model is unaffected.';
  }
}

import type { PanelDefinition, PanelLayout } from '../contracts/panels';
export function defaultLayout(panels: PanelDefinition[]): PanelLayout {
  return {
    version: 1,
    left: panels.find((p) => p.side === 'left' && p.initiallyOpen)?.id ?? null,
    right: panels.find((p) => p.side === 'right' && p.initiallyOpen)?.id ?? null,
    widths: { left: 272, right: 304 },
    pinned: { left: true, right: true },
    placement: Object.fromEntries(panels.map((p) => [p.id, p.side])),
  };
}

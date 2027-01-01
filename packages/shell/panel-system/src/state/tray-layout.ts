import type {
  LayoutAction,
  PanelAction,
  PanelDefinition,
  PanelSide,
  TrayLayout,
  TrayMode,
  TrayState,
} from '../contracts/panels';
import { clampWidth, trayWidth } from '../layout/tray-metrics';
export const sides = ['left', 'right'] as const;
const other = { left: 'right', right: 'left' } as const;
const modes = { show: 'dock', dock: 'dock', float: 'float', hide: 'hidden' } as const;
export function defaultLayout(panels: PanelDefinition[]): TrayLayout {
  const tray = (side: PanelSide): TrayState => {
    const tabs = panels.filter((p) => p.side === side).map((p) => p.id);
    return { tabs, active: tabs[0] ?? '', width: trayWidth.usual, mode: 'dock' };
  };
  return { version: 2, left: tray('left'), right: tray('right'), open: 'right' };
}
export function sideOf(layout: TrayLayout, id: string): PanelSide | undefined {
  return sides.find((side) => layout[side].tabs.includes(id));
}
export function trayOpen(layout: TrayLayout, side: PanelSide, narrow: boolean): boolean {
  return narrow ? layout.open === side : layout[side].mode !== 'hidden';
}
/** The panel is the front one of an open tray. */
export function panelShown(layout: TrayLayout, id: string, narrow: boolean): boolean {
  const side = sideOf(layout, id);
  return (
    side !== undefined && layout[side].active === id && trayOpen(layout, side, narrow)
  );
}
/** The trays on screen with a guest: the right one is open, and no panel is in front of it. */
export function withGuest(layout: TrayLayout, narrow: boolean): TrayLayout {
  const open = trayOpen(layout, 'right', narrow);
  const lent = open ? layout : placed(layout, 'right', 'dock', narrow);
  return changed(lent, 'right', { active: '' });
}
/** Whether an action needs the tray of a guest. A narrow window has room for one tray only. */
export function needsGuestTray(
  layout: TrayLayout,
  action: PanelAction,
  narrow: boolean,
): boolean {
  if (narrow || action.type === 'reset') return true;
  const side = 'side' in action ? action.side : sideOf(layout, action.id);
  return side === 'right';
}
/** What an action makes of the trays, in a narrow window or a wide one. */
export function layoutAfter(
  layout: TrayLayout,
  action: LayoutAction,
  narrow: boolean,
): TrayLayout {
  switch (action.type) {
    case 'move':
      return moved(layout, action, narrow);
    case 'resize':
      return changed(layout, action.side, { width: clampWidth(action.width) });
    case 'follow':
      return followed(layout, action);
    case 'open':
    case 'toggle':
    case 'leave':
      return turned(layout, action, narrow);
    default:
      return placed(layout, action.side, modes[action.type], narrow);
  }
}
function changed(
  layout: TrayLayout,
  side: PanelSide,
  change: Partial<TrayState>,
): TrayLayout {
  return { ...layout, [side]: { ...layout[side], ...change } };
}
function placed(
  layout: TrayLayout,
  side: PanelSide,
  mode: TrayMode,
  narrow: boolean,
): TrayLayout {
  if (!narrow) return changed(layout, side, { mode });
  return { ...layout, open: mode === 'hidden' ? null : side };
}
/**
 * The panel comes to the front of its tray, but no tray opens or closes for it: the drawing
 * would jump below the pointer, and a list or tool that is in use would go away.
 */
function followed(
  layout: TrayLayout,
  { id, unless }: Extract<LayoutAction, { type: 'follow' }>,
): TrayLayout {
  const side = sideOf(layout, id);
  if (!side || layout[side].active === unless) return layout;
  return changed(layout, side, { active: id });
}
function turned(
  layout: TrayLayout,
  { type, id }: Extract<LayoutAction, { type: 'open' | 'toggle' | 'leave' }>,
  narrow: boolean,
): TrayLayout {
  const side = sideOf(layout, id);
  if (!side) return layout;
  if (type === 'leave') return left(layout, side, narrow);
  if (type === 'toggle' && narrow && panelShown(layout, id, narrow))
    return { ...layout, open: null };
  return revealed(changed(layout, side, { active: id }), side, narrow);
}
/** The tray turns to its first other panel. In a narrow window the other tray opens. */
function left(layout: TrayLayout, side: PanelSide, narrow: boolean): TrayLayout {
  const { tabs, active } = layout[side];
  const next = changed(layout, side, {
    active: tabs.find((t) => t !== active) ?? active,
  });
  return narrow ? { ...next, open: other[side] } : next;
}
function revealed(layout: TrayLayout, side: PanelSide, narrow: boolean): TrayLayout {
  if (!narrow && layout[side].mode !== 'hidden') return layout;
  return placed(layout, side, 'dock', narrow);
}
function moved(
  layout: TrayLayout,
  { id, side }: { id: string; side: PanelSide },
  narrow: boolean,
): TrayLayout {
  const from = sideOf(layout, id);
  // The last panel stays: an empty tray would have nothing to bring it back with.
  if (!from || from === side || layout[from].tabs.length < 2) return layout;
  const tabs = layout[from].tabs.filter((tab) => tab !== id);
  const active = layout[from].active === id ? (tabs[0] ?? '') : layout[from].active;
  const taken = changed(layout, from, { tabs, active });
  const put = { tabs: [...taken[side].tabs, id], active: id };
  return revealed(changed(taken, side, put), side, narrow);
}

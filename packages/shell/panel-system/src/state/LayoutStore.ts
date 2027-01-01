import type { PanelAction, PanelDefinition, TrayLayout } from '../contracts/panels';
import { readLayout, saveLayout } from './layout-storage';
import { defaultLayout, layoutAfter, needsGuestTray } from './tray-layout';
export interface LayoutState {
  layout: TrayLayout;
  /** Full canvas: only the drawing and its strip are on screen. */
  focused: boolean;
  /** Stands in the right tray for a while in place of its panels. Empty when nothing does. */
  guest: string;
  /** Why the trays can't be kept for next time, or empty. */
  message: string;
}
/** The trays of one workspace. Every change is kept on this device. */
export class LayoutStore {
  private readonly panels: PanelDefinition[];
  private readonly narrow: () => boolean;
  private readonly listeners = new Set<() => void>();
  private state: LayoutState;
  constructor(panels: PanelDefinition[], narrow: () => boolean) {
    this.panels = panels;
    this.narrow = narrow;
    this.state = { layout: readLayout(panels), focused: false, guest: '', message: '' };
  }
  readonly get = (): LayoutState => this.state;
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return (): void => {
      this.listeners.delete(listener);
    };
  };
  readonly dispatch = (action: PanelAction): void => {
    const before = this.state;
    const narrow = this.narrow();
    // Nobody sees the panel under a guest, so its icon brings it back instead of closing it.
    const meant =
      before.guest && action.type === 'toggle'
        ? ({ ...action, type: 'open' } as const)
        : action;
    const layout =
      meant.type === 'reset'
        ? defaultLayout(this.panels)
        : layoutAfter(before.layout, meant, narrow);
    // Whoever needs a tray ends full canvas. A new selection or another width needs none.
    const quiet = action.type === 'follow' || action.type === 'resize';
    const stays = quiet || !needsGuestTray(layout, action, narrow);
    this.set({
      layout,
      focused: before.focused && quiet,
      guest: stays ? before.guest : '',
      message: saveLayout(layout),
    });
  };
  /** Lends the right tray, or takes it back with an empty name. The layout stays as it is. */
  readonly setGuest = (guest: string): void => {
    if (guest !== this.state.guest) this.set({ ...this.state, guest });
  };
  readonly toggleFocus = (): void => {
    this.set({ ...this.state, focused: !this.state.focused });
  };
  private set(state: LayoutState): void {
    this.state = state;
    for (const listener of this.listeners) listener();
  }
}

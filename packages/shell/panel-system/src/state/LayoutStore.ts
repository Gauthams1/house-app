import type { PanelAction, PanelDefinition, TrayLayout } from '../contracts/panels';
import { readLayout, saveLayout } from './layout-storage';
import { defaultLayout, layoutAfter } from './tray-layout';
export interface LayoutState {
  layout: TrayLayout;
  /** Full canvas: only the drawing and its strip are on screen. */
  focused: boolean;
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
    this.state = { layout: readLayout(panels), focused: false, message: '' };
  }
  readonly get = (): LayoutState => this.state;
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return (): void => {
      this.listeners.delete(listener);
    };
  };
  readonly dispatch = (action: PanelAction): void => {
    const layout =
      action.type === 'reset'
        ? defaultLayout(this.panels)
        : layoutAfter(this.state.layout, action, this.narrow());
    // Whoever needs a tray ends full canvas; following the selection does not.
    const focused = this.state.focused && action.type === 'follow';
    this.set({ layout, focused, message: saveLayout(layout) });
  };
  readonly toggleFocus = (): void => {
    this.set({ ...this.state, focused: !this.state.focused });
  };
  private set(state: LayoutState): void {
    this.state = state;
    for (const listener of this.listeners) listener();
  }
}

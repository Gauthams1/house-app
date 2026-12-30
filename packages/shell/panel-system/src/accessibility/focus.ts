export const tabId = (panel: string): string => `house-tab-${panel}`;
export const railId = (panel: string): string => `house-rail-${panel}`;
export const panelId = (panel: string): string => `house-panel-${panel}`;
export const menuId = (side: string): string => `house-tray-menu-${side}`;
/** Moves the focus once the change that made the element visible is on screen. */
export function focusSoon(id: string): void {
  requestAnimationFrame(() => {
    document.getElementById(id)?.focus({ preventScroll: true });
  });
}
/** Goes to the drawing when it answers to keys, or else to the part of the page around it. */
export function focusCanvas(): void {
  requestAnimationFrame(() => {
    const main = document.getElementById('main-content');
    const drawing = main?.querySelector<HTMLElement>('[role=application]') ?? main;
    drawing?.focus({ preventScroll: true });
  });
}

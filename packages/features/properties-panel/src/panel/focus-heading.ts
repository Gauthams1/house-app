/** The name at the top of the panel. Other parts of the app put the focus on it. */
export const headingId = 'instance-name';
/** Puts the focus on the heading once the panel shows the new element. */
export function focusHeading(): void {
  requestAnimationFrame((): void => {
    document.getElementById(headingId)?.focus();
  });
}

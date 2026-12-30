/**
 * Takes the focus along when another panel opens Issues: to the issues of the selected
 * element, otherwise to the heading.
 */
export function focusIssues(): void {
  requestAnimationFrame((): void => {
    const panel = document.querySelector('.issues');
    const target = panel?.querySelector<HTMLElement>('[aria-current]');
    (target ?? panel?.querySelector<HTMLElement>('h2'))?.focus();
  });
}

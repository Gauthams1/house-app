/** Where keys belong to what is in front: a field, a list of choices, or a sheet on top. */
const BUSY =
  'input:not([type=checkbox],[type=range]),textarea,select,[contenteditable=true],[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=slider]';
/** Nobody is typing, nothing lies on top, and nobody has used this key yet. */
export function isFreeKey(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.altKey) return false;
  return !(event.target instanceof HTMLElement && event.target.closest(BUSY));
}
/** The key as the lists of shortcuts write it: `p`, `?`, `⌘z`, `⇧⌘z`. */
export function shortcutOf({
  key,
  metaKey,
  ctrlKey,
  shiftKey,
}: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'shiftKey'>): string {
  if (!metaKey && !ctrlKey) return key.toLowerCase();
  return `${shiftKey ? '⇧' : ''}⌘${key.toLowerCase()}`;
}

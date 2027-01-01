/** Where keys belong to what is in front: a field, a list of choices, or a sheet on top. */
const BUSY =
  'input:not([type=checkbox],[type=range]),textarea,select,[contenteditable=true],[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=slider]';
/** Nobody is typing, nothing lies on top, and nobody has used this key yet. */
export function isFreeKey(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.altKey) return false;
  return !(event.target instanceof HTMLElement && event.target.closest(BUSY));
}
/** A field in which someone writes. */
const TEXT =
  'input:not([type=checkbox],[type=radio],[type=range],[type=file]),textarea,[contenteditable=true]';
/**
 * What Undo takes back at this place: what someone typed there, or the last step of the
 * project. A staged field shows what the project holds as long as nothing is half typed.
 */
export function undoPlace(place: Element | null): 'text' | 'project' {
  return place?.matches(TEXT) && !place.matches('[data-staged=clean]')
    ? 'text'
    : 'project';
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

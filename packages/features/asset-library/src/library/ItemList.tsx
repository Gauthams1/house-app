import { useCallback, useEffect } from 'react';
import type { KeyboardEvent, ReactElement, RefObject } from 'react';
import { sizeText, useHand, usePreferences } from '@house/editor-react';
import type { RootState } from '@house/editor-state';
import { Button } from '@house/ui';
import { useSelector } from 'react-redux';
import type { DrawItem } from './ItemPicture';
import { ItemTile } from './ItemTile';
import { nextItem } from './item-use';
import type { Library } from './useLibrary';
interface Props {
  library: Library;
  list: RefObject<HTMLDivElement | null>;
  draw: DrawItem;
}
/** Every item that fits the filters, in three columns. */
export function ItemList({ library, list, draw }: Props): ReactElement {
  const { items } = library.found;
  const { chosen, choose } = library;
  const preferences = usePreferences();
  const readOnly = useSelector(({ workspace }: RootState) => workspace.readOnly);
  const hand = useHand();
  const held = hand?.tool === 'asset' ? hand.item : undefined;
  const entry = chosen && items.includes(chosen) ? chosen : items[0];
  const move = useCallback((event: KeyboardEvent<HTMLElement>): void => {
    const tiles = Array.from(event.currentTarget.parentElement?.children ?? []);
    const to = nextItem(event.key, tiles.indexOf(event.currentTarget), tiles.length);
    const tile = to === undefined ? undefined : tiles[to];
    if (!(tile instanceof HTMLElement)) return;
    event.preventDefault();
    tile.focus();
  }, []);
  useScroll(list, library);
  return (
    <div className="library-scroll" ref={list}>
      {items.length > 0 && (
        <div role="listbox" aria-label="Items" className="library-items">
          {items.map((item) => (
            <ItemTile
              key={item.id}
              item={item}
              size={item.placeable ? sizeText(item.asset, preferences) : undefined}
              usable={item.placeable && !readOnly}
              favourite={preferences.favorites.includes(item.id)}
              chosen={item === chosen}
              held={item.id === held}
              first={item === entry}
              draw={draw}
              choose={choose}
              onKeyDown={move}
            />
          ))}
        </div>
      )}
      <Elsewhere library={library} />
    </div>
  );
}
/** Says when nothing fits, and where the rest of what you typed is. */
function Elsewhere({ library }: { library: Library }): ReactElement | null {
  const { found, shown, change } = library;
  const more = found.elsewhere > 0 && (shown.typed.trim() || !found.items.length);
  if (found.items.length > 0 && !more) return null;
  return (
    <div className="library-none">
      {!found.items.length && <p>{nothingFound(library)}</p>}
      {more && (
        <Button
          variant="secondary"
          onClick={(): void => {
            change({ category: '' });
          }}
        >
          Show {found.elsewhere} in other categories
        </Button>
      )}
    </div>
  );
}
/** Says where was searched, because the category stays chosen while you type. */
function nothingFound({ found, shown }: Library): string {
  const { category, offline } = shown;
  const typed = shown.typed.trim();
  if (!typed) return 'Nothing in this category is available offline.';
  const what = offline ? 'Nothing available offline' : 'Nothing';
  return found.elsewhere
    ? `${what} in ${category} matches “${typed}”.`
    : `${what} in the library matches “${typed}”. Try another name.`;
}
/** Other filters start at the top. An item chosen elsewhere comes into sight. */
function useScroll(
  list: RefObject<HTMLElement | null>,
  { shown, chosen }: Library,
): void {
  useEffect((): void => {
    list.current?.scrollTo({ top: 0 });
  }, [list, shown]);
  useEffect((): void => {
    list.current
      ?.querySelector(`[data-item="${CSS.escape(chosen?.id ?? '')}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [list, chosen]);
}

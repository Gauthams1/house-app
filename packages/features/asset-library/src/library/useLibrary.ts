import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
  putAway,
  useChosenPiece,
  useEditorDispatch,
  usePreferences,
} from '@house/editor-react';
import { preferencesChanged } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import { libraryItems } from '../inventory/library-items';
import type { LibraryItem } from '../inventory/library-items';
import { searchLibrary } from './search';
import type { Found, LibraryFilter } from './search';
export interface Library {
  filter: LibraryFilter;
  /** The filter of the items on screen. The fields never wait for the drawings. */
  shown: LibraryFilter;
  change: (next: Partial<LibraryFilter>) => void;
  found: Found;
  /** Stays chosen when it has been set down, so the next one is a click away. */
  chosen: LibraryItem | undefined;
  /** Shows what an item is, with empty hands. */
  choose: (id: string | undefined) => void;
}
const START = { typed: '', category: 'Furniture' };
const itemOf = (id: string | undefined): LibraryItem | undefined =>
  libraryItems.find((item) => item.id === id);
/** What the library shows: its filters, what they find, and the chosen item. */
export function useLibrary(): Library {
  const [text, setText] = useState(START);
  const [chosenId, setChosen] = useState<string>();
  const [offline, setOffline] = useOfflineOnly();
  const { favorites } = usePreferences();
  const filter = useMemo(() => ({ ...text, offline }), [text, offline]);
  const shown = useDeferredValue(filter);
  const found = useMemo(
    () => favouritesFirst(searchLibrary(shown), favorites),
    [shown, favorites],
  );
  useItemInHand((item): void => {
    setChosen(item.id);
    if (!found.items.includes(item)) setText({ typed: '', category: item.category });
  });
  const choose = useCallback((id: string | undefined): void => {
    putAway();
    setChosen(id);
  }, []);
  return {
    ...{ filter, shown },
    change: ({ offline: only = offline, ...next }): void => {
      setText({ ...text, ...next });
      if (only !== offline) setOffline(only);
    },
    found,
    chosen: itemOf(chosenId),
    choose,
  };
}
/** An item can be picked up elsewhere, such as from Find. The library then shows it. */
function useItemInHand(show: (item: LibraryItem) => void): void {
  const piece = useChosenPiece();
  const id = piece?.tool === 'asset' ? piece.item : undefined;
  const [shown, setShown] = useState<string>();
  if (id === shown) return;
  setShown(id);
  const item = itemOf(id);
  if (item) show(item);
}
/** Kept with the preferences, because it says something about the place you work in. */
function useOfflineOnly(): [boolean, (only: boolean) => void] {
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  const set = (only: boolean): void => {
    dispatch(preferencesChanged({ ...preferences, showUnavailable: !only }));
  };
  return [!preferences.showUnavailable, set];
}
function favouritesFirst(found: Found, favourites: Preferences['favorites']): Found {
  const rank = ({ id }: LibraryItem): number => Number(!favourites.includes(id));
  return { ...found, items: [...found.items].sort((a, b) => rank(a) - rank(b)) };
}

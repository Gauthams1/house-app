import { memo, useRef } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { ItemFoot } from './ItemFoot';
import { ItemList } from './ItemList';
import type { DrawItem } from './ItemPicture';
import { LibraryFilters } from './LibraryFilters';
import { useLibrary } from './useLibrary';
interface Props {
  selected: Element | undefined;
  draw: DrawItem;
}
/** Everything you can place on the drawing or put on a floor. */
export const LibraryPanel = memo(function LibraryPanel({
  selected,
  draw,
}: Props): ReactElement {
  const library = useLibrary();
  const list = useRef<HTMLDivElement>(null);
  const offline = useRef<HTMLElement>(null);
  const focusOn = (tile: string): void => {
    list.current?.querySelector<HTMLElement>(tile)?.focus();
  };
  return (
    <div className="library-panel" data-keeps-hand>
      <LibraryFilters
        library={library}
        offline={offline}
        enter={(): void => {
          focusOn('[tabindex="0"]');
        }}
      />
      <ItemList library={library} list={list} draw={draw} />
      <ItemFoot
        item={library.chosen}
        selected={selected}
        nothing={!library.found.items.length}
        showOffline={(): void => {
          library.choose(undefined);
          library.change({ offline: true, category: '' });
          offline.current?.focus();
        }}
        back={(): void => {
          focusOn('[aria-selected="true"]');
        }}
      />
    </div>
  );
});

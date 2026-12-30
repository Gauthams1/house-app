import { memo } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { handSource } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import { Button, Icon } from '@house/ui';
import type { LibraryItem } from '../inventory/library-items';
import { ItemPicture } from './ItemPicture';
import type { DrawItem } from './ItemPicture';
/** The piece that stands for an item, at its true size. */
export function itemPiece({ id, asset: { width, depth } }: LibraryItem): Hand {
  return { tool: 'asset', item: id, width, depth };
}
interface Props {
  item: LibraryItem;
  /** How large it is, for what can be placed. */
  size: string | undefined;
  /** It can be taken in hand. */
  usable: boolean;
  favourite: boolean;
  chosen: boolean;
  held: boolean;
  /** Tab leads to one tile. The arrow keys lead to the others. */
  first: boolean;
  draw: DrawItem;
  choose: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
/** One item: a press takes it in hand, or shows what it is when it cannot be placed. */
export const ItemTile = memo(function ItemTile(props: Props): ReactElement {
  const { item, size, usable, chosen, held, first, draw, choose, onKeyDown } = props;
  const show = {
    onClick: (): void => {
      choose(item.id);
    },
  };
  return (
    <Button
      variant="ghost"
      className="library-item"
      role="option"
      aria-selected={chosen}
      tabIndex={first ? 0 : -1}
      data-item={item.id}
      onKeyDown={onKeyDown}
      {...(usable ? handSource(() => itemPiece(item), held) : show)}
    >
      <span className="library-picture">
        <ItemPicture item={item} draw={draw} />
      </span>
      <span className="library-name">{item.name}</span>
      {size && <small>{size}</small>}
      {props.favourite && (
        <span className="library-star">
          <Icon name="favourite-on" />
          <span className="sr-only">Favourite</span>
        </span>
      )}
    </Button>
  );
});

import type { ReactElement, ReactNode } from 'react';
import {
  handSource,
  sizeText,
  useEditorDispatch,
  useHand,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import { elementChanged } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { Button } from '@house/ui';
import { AssetFavorite } from '../favorites/AssetFavorite';
import type { LibraryItem } from '../inventory/library-items';
import { itemPiece } from './ItemTile';
import { itemUse } from './item-use';
interface Actions {
  /** Shows only what can be used without a connection. */
  showOffline: () => void;
  /** Gives the focus back to the tile of the chosen item. */
  back: () => void;
}
interface Props extends Actions {
  item: LibraryItem | undefined;
  selected: Element | undefined;
  /** Nothing is listed, so there is nothing to choose. */
  nothing: boolean;
}
const VIEW_ONLY = 'View only. Reviewers can’t change the model.';
/** What the chosen item is, and the button that brings it into the project. */
export function ItemFoot(props: Props): ReactElement | null {
  const { item, selected, nothing, ...actions } = props;
  const { readOnly } = useWorkspace();
  if (!item && nothing && !readOnly) return null;
  if (!item)
    return (
      <div className="library-foot">
        <p>{readOnly ? VIEW_ONLY : 'Choose an item to place it on the drawing.'}</p>
      </div>
    );
  return (
    <section className="library-foot" aria-label="Chosen item">
      <div className="library-title">
        <h3>{item.name}</h3>
        <AssetFavorite id={item.id} />
      </div>
      <Facts item={item} />
      <Use item={item} selected={selected} {...actions} />
      {readOnly && <p>{VIEW_ONLY}</p>}
    </section>
  );
}
function Facts({ item }: { item: LibraryItem }): ReactElement {
  const preferences = usePreferences();
  const { asset, placeable, category, source, licence } = item;
  const what = placeable
    ? `${sizeText(asset, preferences)} ${preferences.units} footprint`
    : category;
  return (
    <p className="library-facts">
      {what}
      {item.offline && ' · Available offline'}
      <br />
      {[...new Set([source, licence])].join(' · ')}
    </p>
  );
}
type UseProps = Omit<Props, 'nothing'> & { item: LibraryItem };
function Use({ item, selected, showOffline, back }: UseProps): ReactNode {
  switch (itemUse(item)) {
    case 'place':
      return <Place item={item} />;
    case 'apply':
      return <Apply item={item} selected={selected} back={back} />;
    case 'missing':
      return <Missing showOffline={showOffline} />;
    case 'sky':
      return <p>Used as the sky in 3D.</p>;
    default:
      return <p>Part of the house itself. Add building parts in Build.</p>;
  }
}
function Place({ item }: { item: LibraryItem }): ReactElement {
  const { readOnly } = useWorkspace();
  const hand = useHand();
  const held = hand?.tool === 'asset' && hand.item === item.id;
  return (
    <Button
      variant={held ? 'secondary' : 'default'}
      disabled={readOnly}
      aria-label={held ? 'Cancel' : `Place ${item.name}`}
      {...handSource(() => itemPiece(item), held)}
    >
      {held ? 'Cancel' : 'Place'}
    </Button>
  );
}
/** A surface goes on the floor of the selected room. */
function Apply({ item, selected, back }: Omit<UseProps, 'showOffline'>): ReactElement {
  const { readOnly } = useWorkspace();
  const dispatch = useEditorDispatch();
  const room = selected?.kind === 'room' ? selected : undefined;
  const done = room?.material === item.id;
  return (
    <>
      <Button
        variant="default"
        disabled={!room || done || readOnly}
        aria-label={`Apply ${item.name}`}
        onClick={(): void => {
          if (room) dispatch(elementChanged({ ...room, material: item.id }));
          back();
        }}
      >
        Apply
      </Button>
      <p>
        {room ? floorWords(room.name, done) : 'Select a room to apply it to the floor.'}
      </p>
    </>
  );
}
const floorWords = (room: string, done: boolean): string =>
  done ? `This is the floor of ${room}.` : `To the floor of ${room}.`;
function Missing({ showOffline }: Pick<Actions, 'showOffline'>): ReactElement {
  return (
    <>
      <p className="library-missing">
        Not on this device. Choose an item that is available offline.
      </p>
      <Button variant="secondary" className="library-wide" onClick={showOffline}>
        Show items available offline
      </Button>
    </>
  );
}

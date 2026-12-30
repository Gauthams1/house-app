import type { ReactElement } from 'react';
import { hasPicture } from '@house/asset-library';
import type { LibraryItem } from '@house/asset-library';
import { usePreferences, useWorkspace } from '@house/editor-react';
import { preferencesSchema } from '@house/editor-state';
import { Button, Icon } from '@house/ui';
import { useListChange } from '../fields/usePreferenceChange';
import { Facts, Plate, PlateSection, Result } from '../layout/Result';
import { Hint } from '../layout/Section';
import { useSettingsServices } from '../services/SettingsServices';
import { itemUses } from './element-text';
/** One item: its drawing on a grid of one metre, then where it comes from. */
export function ItemResult({ item }: { item: LibraryItem }): ReactElement {
  const { draw } = useSettingsServices();
  const { elements, building } = useWorkspace();
  const { width, depth } = item.asset;
  return (
    <Result
      title={item.name}
      note={item.category}
      left={item.placeable && '1 m grid'}
      right={item.placeable && `${width.toFixed(2)} × ${depth.toFixed(2)} m footprint`}
      below={
        <Plate>
          <PlateSection>
            <Facts
              facts={[
                ['Source', item.source],
                ['Licence', item.licence],
                ['Availability', availability(item)],
                ['In this project', itemUses(item.id, elements, building)],
              ]}
            />
            {item.licenceNote && <Hint>{item.licenceNote}</Hint>}
            <FavouriteButton id={item.id} />
          </PlateSection>
        </Plate>
      }
    >
      {hasPicture(item) ? (
        <div className="item-drawing">{draw.item(item.asset, true)}</div>
      ) : (
        <Plate>
          <PlateSection title={item.category}>
            <Hint>This item has no placeable footprint.</Hint>
          </PlateSection>
        </Plate>
      )}
    </Result>
  );
}
function availability({ offline, placeable, asset }: LibraryItem): string {
  if (offline) return 'Available offline';
  if (asset.kind === 'environment') return 'Not included';
  return placeable ? 'Drawn by Home' : 'Built by Home as you design';
}
function FavouriteButton({ id }: { id: string }): ReactElement {
  const preferences = usePreferences();
  const change = useListChange();
  const on = preferences.favorites.includes(id);
  const favorites = on
    ? preferences.favorites.filter((other) => other !== id)
    : [...preferences.favorites, id];
  const kept = preferencesSchema.shape.favorites.safeParse(favorites).success;
  return (
    <>
      <Button
        type="button"
        disabled={!kept}
        onClick={(): void => {
          change({ favorites });
        }}
      >
        <Icon name={on ? 'favourite-on' : 'favourite'} />
        {on ? 'Remove from favourites' : 'Add to favourites'}
      </Button>
      {!kept && <Hint>You have as many favourites as Home keeps. Remove one first.</Hint>}
    </>
  );
}

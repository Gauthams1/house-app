import { memo, useState } from 'react';
import type { ReactElement } from 'react';
import { findItems, itemCategories, libraryItems } from '@house/asset-library';
import type { LibraryItem } from '@house/asset-library';
import { usePreferences } from '@house/editor-react';
import { Icon } from '@house/ui';
import { FilterCheck, FilterSelect, SearchField } from '../fields/Filters';
import { Page } from '../layout/Page';
import { ResultList } from '../layout/ResultList';
import { NoMatches } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { ItemResult } from './ItemResult';
import { ItemThumbnail } from './ItemThumbnail';
const all = String(libraryItems.length);
const textures = libraryItems.filter((item) => item.asset.texture).length;
const models = libraryItems.filter((item) => item.asset.model).length;
interface Filter {
  text: string;
  category: string;
  offline: boolean;
  favourites: boolean;
}
const everything: Filter = { text: '', category: '', offline: false, favourites: false };
/** What the library holds, where it comes from and under which licence. */
export function LibraryPage(): ReactElement {
  const { favorites } = usePreferences();
  const [filter, setFilter] = useState(everything);
  const [picked, setPicked] = useState('');
  const found = findItems({
    ...filter,
    favourites: filter.favourites ? favorites : undefined,
  });
  const shown = found.find((item) => item.id === picked) ?? found[0];
  return (
    <Page id="assets" result={shown ? <ItemResult item={shown} /> : <NoMatches />}>
      <Section>
        <LibraryFilters filter={filter} change={setFilter} />
        <p className="settings-hint" role="status">
          {found.length} of {all} items
        </p>
        <ResultList
          label="Library items"
          items={found}
          chosen={shown?.id}
          choose={setPicked}
        >
          {(item) => <ItemRow item={item} favourite={favorites.includes(item.id)} />}
        </ResultList>
        <Hint>
          {textures} textures · {models} 3D models · saved offline
        </Hint>
        <Hint>To place objects or apply finishes, open Library in your project.</Hint>
      </Section>
    </Page>
  );
}
function LibraryFilters({
  filter,
  change,
}: {
  filter: Filter;
  change: (filter: Filter) => void;
}): ReactElement {
  return (
    <>
      <SearchField
        label="Search library"
        value={filter.text}
        change={(text): void => {
          change({ ...filter, text });
        }}
      />
      <FilterSelect
        label="Category"
        all="All categories"
        options={itemCategories}
        value={filter.category}
        change={(category): void => {
          change({ ...filter, category });
        }}
      />
      <div className="settings-line">
        <FilterCheck
          label="Favourites only"
          value={filter.favourites}
          change={(favourites): void => {
            change({ ...filter, favourites });
          }}
        />
        <FilterCheck
          label="Available offline"
          value={filter.offline}
          change={(offline): void => {
            change({ ...filter, offline });
          }}
        />
      </div>
    </>
  );
}
/** Rows stay as they are while the choice moves over them. */
const ItemRow = memo(function ItemRow({
  item,
  favourite,
}: {
  item: LibraryItem;
  favourite: boolean;
}): ReactElement {
  return (
    <>
      <ItemThumbnail item={item} />
      <b>{item.name}</b>
      {favourite && <Icon name="favourite-on" />}
    </>
  );
});

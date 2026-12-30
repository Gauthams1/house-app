import { useId } from 'react';
import type { KeyboardEvent, ReactElement, RefObject } from 'react';
import { Checkbox, Icon, Input, NativeSelect } from '@house/ui';
import { itemCategories, libraryItems } from '../inventory/library-items';
import type { Library } from './useLibrary';
interface Props {
  library: Library;
  /** The checkbox takes the focus when a message sends you there. */
  offline: RefObject<HTMLElement | null>;
  /** Moves the focus into the items. */
  enter: () => void;
}
/** Search field, category and what is available, with how much that leaves. */
export function LibraryFilters({ library, offline, enter }: Props): ReactElement {
  const { filter, change, found } = library;
  const total = libraryItems.length;
  const count = found.items.length;
  const label = useId();
  return (
    <div className="library-filters">
      <FindField library={library} enter={enter} />
      <NativeSelect
        aria-label="Category"
        value={filter.category}
        onChange={(event): void => {
          change({ category: event.target.value });
        }}
      >
        <option value="">All</option>
        {itemCategories.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </NativeSelect>
      <label className="library-offline" id={label}>
        <Checkbox
          ref={offline}
          aria-labelledby={label}
          checked={filter.offline}
          onCheckedChange={(only): void => {
            change({ offline: only });
          }}
        />
        Available offline only
      </label>
      <p role="status">
        {count < total ? `${String(count)} of ${String(total)}` : count} items
      </p>
    </div>
  );
}
type FindProps = Pick<Props, 'library' | 'enter'>;
function FindField({ library, enter }: FindProps): ReactElement {
  const { typed } = library.filter;
  const clear = (): void => {
    library.change({ typed: '' });
  };
  // Without a search text, Escape belongs to the tray.
  const keys: Record<string, () => void> = {
    ArrowDown: enter,
    ...(typed && { Escape: clear }),
  };
  const press = (event: KeyboardEvent): void => {
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };
  return (
    <div className="library-find">
      <Icon name="find" />
      <Input
        type="search"
        autoComplete="off"
        aria-label="Search library"
        placeholder="Search library"
        value={typed}
        onKeyDownCapture={press}
        onChange={(event): void => {
          library.change({ typed: event.target.value });
        }}
      />
    </div>
  );
}

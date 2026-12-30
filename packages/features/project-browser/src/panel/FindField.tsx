import type { KeyboardEvent, ReactElement } from 'react';
import { Icon, Input } from '@house/ui';
interface Props {
  floor: string;
  query: string;
  change: (query: string) => void;
  /** Selects the first find. */
  choose: () => void;
  /** Moves the focus into the list. */
  enter: () => void;
}
export function FindField({ floor, query, change, choose, enter }: Props): ReactElement {
  const keys: Record<string, () => void> = {
    Enter: choose,
    ArrowDown: enter,
    // Without a search text, Escape belongs to the tray.
    ...(query && {
      Escape: (): void => {
        change('');
      },
    }),
  };
  // On the way down to the field, so that the tray sees that the key has been used.
  const press = (event: KeyboardEvent): void => {
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };
  return (
    <div className="model-find">
      <Icon name="find" />
      <Input
        type="search"
        autoComplete="off"
        aria-label={`Find on ${floor} by name or ID`}
        placeholder={`Find on ${floor}`}
        value={query}
        onKeyDownCapture={press}
        onChange={(event): void => {
          change(event.target.value);
        }}
      />
    </div>
  );
}

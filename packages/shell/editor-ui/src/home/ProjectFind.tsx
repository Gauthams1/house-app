import { useEffect, useRef } from 'react';
import type { ReactElement, RefObject } from 'react';
import { Icon, IconButton, Input } from '@house/ui';
import { BarSlot } from '../bar/BarSlot';
interface Props {
  query: string;
  change: (query: string) => void;
}
/** The field in the bar that narrows the shelf. "/" jumps to it and Escape empties it. */
export function ProjectFind({ query, change }: Props): ReactElement {
  const field = useRef<HTMLInputElement>(null);
  useFindKey(field);
  return (
    <BarSlot>
      <div className="home-find">
        <Icon name="find" />
        <Input
          ref={field}
          type="search"
          aria-label="Find a project"
          placeholder="Find a project…"
          maxLength={120}
          value={query}
          onChange={(event): void => {
            change(event.target.value);
          }}
        />
        {query ? (
          <IconButton
            icon="close"
            label="Clear search"
            onClick={(): void => {
              change('');
              field.current?.focus();
            }}
          />
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </div>
    </BarSlot>
  );
}
const TAKES_KEYS =
  'input, textarea, select, [contenteditable], [role=menu], [role=dialog], [role=alertdialog]';
function useFindKey(field: RefObject<HTMLInputElement | null>): void {
  useEffect(() => {
    const focus = (event: KeyboardEvent): void => {
      const from = event.target;
      if (event.key !== '/' || (from instanceof Element && from.closest(TAKES_KEYS)))
        return;
      event.preventDefault();
      field.current?.select();
    };
    window.addEventListener('keydown', focus);
    return (): void => {
      window.removeEventListener('keydown', focus);
    };
  }, [field]);
}

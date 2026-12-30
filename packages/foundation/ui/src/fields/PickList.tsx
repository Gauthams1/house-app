import { Combobox } from '@base-ui/react/combobox';
import { Icon } from '@house/ui-icons';
import { useId, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { field, laidSheet, menuRow } from '../primitives/surfaces';
export interface PickOption {
  value: string;
  label: string;
  /** Said at the right, such as an ID. */
  note?: string;
  picture?: ReactNode;
}
interface Props {
  label: string;
  value: string;
  options: PickOption[];
  change: (value: string) => void;
  /** Words in the empty search field, such as "Find a room". */
  find: string;
  /** Shown while no option is chosen. */
  placeholder?: string;
  /** Offers the typed words as a value of their own when no option has that name. */
  custom?: boolean;
}
const row = `${menuRow} py-1 leading-[18px] data-highlighted:bg-accent data-selected:bg-ink data-selected:text-tray data-selected:data-highlighted:outline-2 data-selected:data-highlighted:-outline-offset-2 data-selected:data-highlighted:outline-foam`;
/** Every word has to occur, in any order. */
export function optionMatches({ label, note = '' }: PickOption, query: string): boolean {
  const text = `${label} ${note}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word): boolean => text.includes(word));
}
/** The options, and at the end the typed words when they are allowed as a value. */
export function offered(
  options: PickOption[],
  typed: string,
  custom: boolean,
): PickOption[] {
  const words = typed.trim().replace(/\s+/g, ' ');
  const known = options.some((o) => o.label.toLowerCase() === words.toLowerCase());
  return !custom || !words || known
    ? options
    : [...options, { value: words, label: `Use “${words}”` }];
}
/** One of many: shows what is chosen and opens a list that you can search. */
export function PickList({
  label,
  value,
  options,
  change,
  ...rest
}: Props): ReactElement {
  const { find, placeholder = 'Not set', custom = false } = rest;
  const id = useId();
  const [typed, setTyped] = useState('');
  const chosen = options.find((option): boolean => option.value === value) ?? null;
  return (
    <div className="grid min-w-0 content-start gap-[3px]">
      <span id={`${id}-label`} className="text-xs/[15px] text-muted-foreground">
        {label}
      </span>
      <Combobox.Root
        items={offered(options, typed, custom)}
        value={chosen}
        onInputValueChange={setTyped}
        autoHighlight
        itemToStringLabel={(option: PickOption) => option.label}
        isItemEqualToValue={(a: PickOption, b: PickOption) => a.value === b.value}
        filter={optionMatches}
        onValueChange={(option: PickOption | null): void => {
          if (option && option.value !== value) change(option.value);
        }}
      >
        <Combobox.Trigger
          id={id}
          aria-labelledby={`${id}-label ${id}`}
          className={cn(
            'flex min-h-8 w-full cursor-pointer items-center gap-2 px-2 py-1.5 text-left leading-[18px]',
            field,
          )}
        >
          {chosen?.picture}
          <span className="min-w-0 flex-1 wrap-anywhere">
            {chosen?.label ?? placeholder}
          </span>
          <Icon name="chevron-down" className="size-3!" />
        </Combobox.Trigger>
        <OptionSheet label={label} find={find} typed={typed.trim()} />
      </Combobox.Root>
    </div>
  );
}
interface SheetProps extends Pick<Props, 'label' | 'find'> {
  typed: string;
}
function OptionSheet({ label, find, typed }: SheetProps): ReactElement {
  return (
    <Combobox.Portal>
      <Combobox.Positioner
        align="start"
        sideOffset={4}
        collisionPadding={8}
        className="isolate z-50"
      >
        <Combobox.Popup
          aria-label={label}
          className={cn(
            'flex max-h-[min(460px,var(--available-height))] w-69 flex-col gap-[5px] p-[5px]',
            laidSheet,
          )}
        >
          <span className="relative m-[3px] block flex-none">
            <Icon
              name="find"
              className="pointer-events-none absolute top-2 left-[9px] text-muted-foreground"
            />
            <Combobox.Input
              placeholder={find}
              aria-label={find}
              className={cn('h-8 w-full pr-[9px] pl-[30px]', field)}
            />
          </span>
          <Combobox.Empty className="px-[9px] text-muted-foreground not-empty:pb-1.5">
            {typed && `Nothing matches “${typed}”.`}
          </Combobox.Empty>
          <Combobox.List className="min-h-0 overflow-y-auto overscroll-contain outline-none">
            {(option: PickOption): ReactElement => (
              <Combobox.Item key={option.value} value={option} className={row}>
                {option.picture}
                <span className="min-w-0 flex-1 wrap-anywhere">{option.label}</span>
                {option.note && (
                  <span className="text-xs tabular-nums opacity-75">{option.note}</span>
                )}
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}

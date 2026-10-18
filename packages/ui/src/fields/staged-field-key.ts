import type { KeyboardEvent } from 'react';
type FieldKey = Pick<
  KeyboardEvent<HTMLInputElement>,
  'key' | 'preventDefault' | 'stopPropagation'
> & {
  currentTarget: Pick<HTMLInputElement, 'value' | 'blur'>;
};
export function stagedFieldKey(event: FieldKey, original: string): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.currentTarget.value = original;
    event.currentTarget.blur();
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    event.currentTarget.blur();
  }
  event.stopPropagation();
}

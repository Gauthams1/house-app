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
export type DraftVerdict =
  | { kind: 'unchanged' }
  | { kind: 'rejected'; reason: string }
  | { kind: 'commit'; value: number };
export function judgeDraft(raw: string, shown: string, badInput: boolean): DraftVerdict {
  if (badInput) return { kind: 'rejected', reason: 'Enter a valid number.' };
  if (raw.trim() === '') return { kind: 'rejected', reason: 'Enter a number.' };
  const value = Number(raw);
  if (!Number.isFinite(value))
    return { kind: 'rejected', reason: 'Enter a valid number.' };
  if (value === Number(shown)) return { kind: 'unchanged' };
  return { kind: 'commit', value };
}
export function rejectionText(label: string, reason: string): string {
  return `${label} was not changed. ${reason}`;
}
export function staleText(label: string, shown: string): string {
  return `${label} changed to ${shown} while you were editing. Your entry was not applied.`;
}

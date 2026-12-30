import { kindName, partNames } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import type { Naming } from './naming';
import { rowName } from './naming';
export function searchWords(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}
/** Every word must occur in the name, the shown name, the ID or the kind. */
export function matches(e: Element, words: string[], naming: Naming): boolean {
  const type = e.architecture ? partNames[e.architecture.type] : '';
  const text = [e.name, rowName(e, naming), e.id, kindName(e), type].join(' ');
  const lower = text.toLowerCase();
  return words.every((word): boolean => lower.includes(word));
}

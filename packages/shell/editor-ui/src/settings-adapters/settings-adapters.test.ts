import { expect, it } from 'vitest';
import { createEditorStore } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { MemoryStorage } from '../projects/storage-fixture';
import { versionText } from '../projects/RestoreVersion';
import { fitsSheet } from './sheet-fit';
import { storedVersions } from './stored-versions';
const { elements } = createEditorStore().getState().workspace;
it('says when the open floor is larger than its sheet', () => {
  const [first] = elements;
  const deeper = [...elements, { ...first, id: 'R09', y: 8, depth: 1 } as Element];
  expect(fitsSheet(elements, { sheet: 'A4', scale: '50' })).toBe(true);
  expect(fitsSheet(deeper, { sheet: 'A4', scale: '50' })).toBe(false);
  expect(fitsSheet(deeper, { sheet: 'A3', scale: '50' })).toBe(true);
  expect(fitsSheet(deeper, { sheet: 'A4', scale: '100' })).toBe(true);
});
it('counts earlier versions over all projects and skips what cannot be read', () => {
  const storage = new MemoryStorage();
  storage.setItem('house-checkpoints:a', JSON.stringify(['1', '2']));
  storage.setItem('house-checkpoints:b', JSON.stringify(['1']));
  storage.setItem('house-checkpoints:c', '{broken');
  storage.setItem('house-project:a', '{}');
  expect(storedVersions(storage)).toEqual({ versions: 3, projects: 2 });
});
it('describes an earlier version by its age, name and size', () => {
  const file = JSON.stringify({ version: 1, name: 'Lake cabin', elements });
  expect(versionText(file, 1)).toBe('1 change ago · Lake cabin · 9 elements');
  expect(versionText('{broken', 3)).toBe("3 changes ago · can't be read");
});

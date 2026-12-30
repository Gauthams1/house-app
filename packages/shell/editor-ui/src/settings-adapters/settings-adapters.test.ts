import { expect, it } from 'vitest';
import { createEditorStore } from '@house/editor-state';
import { MemoryStorage } from '../projects/storage-fixture';
import { versionText } from '../projects/RestoreVersion';
import { storedVersions } from './stored-versions';
const { elements } = createEditorStore().getState().workspace;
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

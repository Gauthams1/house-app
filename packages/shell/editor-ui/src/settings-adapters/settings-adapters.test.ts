import { expect, it } from 'vitest';
import { MemoryStorage } from '../projects/storage-fixture';
import { storedVersions } from './stored-versions';
it('counts earlier versions over all projects and skips what cannot be read', () => {
  const storage = new MemoryStorage();
  storage.setItem('house-checkpoints:a', JSON.stringify(['1', '2']));
  storage.setItem('house-checkpoints:b', JSON.stringify(['1']));
  storage.setItem('house-checkpoints:c', '{broken');
  storage.setItem('house-project:a', '{}');
  expect(storedVersions(storage)).toEqual({ versions: 3, projects: 2 });
});

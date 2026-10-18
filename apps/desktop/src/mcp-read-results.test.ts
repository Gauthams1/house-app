import { expect, it } from 'vitest';
import { readToolResult } from './mcp-read-results';
import { defaultBuilding } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
const file: ProjectFile = {
  version: 1,
  name: 'Fixture',
  building: defaultBuilding(),
  elements: [],
};
it('pages catalog results and rejects a cursor from an older revision', (): void => {
  const first = readToolResult('house_list_assets', { limit: 2 }, file, 3);
  expect(first).toHaveProperty('structuredContent.data.items.length', 2);
  expect(first).toHaveProperty('structuredContent.data.nextCursor', '3:2');
  expect(readToolResult('house_list_assets', { cursor: '3:2' }, file, 4)).toHaveProperty(
    'isError',
    true,
  );
});
it('requires known identifiers and rejects unknown input properties', (): void => {
  expect(readToolResult('house_get_element', { id: 'missing' }, file, 0)).toHaveProperty(
    'isError',
    true,
  );
  expect(
    readToolResult('house_list_rooms', { path: '/private' }, file, 0),
  ).toHaveProperty('isError', true);
  expect(readToolResult('house_list_levels', { limit: 201 }, file, 0)).toHaveProperty(
    'isError',
    true,
  );
});
it('reads levels and plot without mutating the document', (): void => {
  const before = JSON.stringify(file);
  expect(readToolResult('house_list_levels', {}, file, 0)).toHaveProperty(
    'structuredContent.data.items.0.id',
    'G',
  );
  expect(readToolResult('house_get_plot', {}, file, 0)).toHaveProperty(
    'structuredContent.data.width',
    24,
  );
  expect(JSON.stringify(file)).toBe(before);
});
it('requires an active project for model reads while catalog discovery stays available', (): void => {
  expect(readToolResult('house_get_project', {}, undefined, 0)).toHaveProperty(
    'isError',
    true,
  );
  expect(readToolResult('house_list_assets', {}, undefined, 0)).toHaveProperty(
    'structuredContent',
  );
  expect(readToolResult('unknown', {}, file, 0)).toBeUndefined();
});

import { expect, it } from 'vitest';
import fixture from '@house/project-model/examples/test-mcp.house.json?raw';
import { parseProject } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { elementEditReason, placementReason } from './element-edit-reason';
const file = parseProject(fixture);
const found = file.elements.find((e): boolean => e.kind === 'room' && e.levelId === 'G');
if (!found) throw new Error('fixture has no ground room');
const room: Element = found;
const edit = (change: Partial<Element>): string =>
  elementEditReason({ ...room, ...change }, file.elements, file.building);
it('accepts an unchanged room and a small move inside the footprint', (): void => {
  expect(edit({})).toBe('');
  expect(edit({ x: room.x + 0.1 })).toBe('');
});
it('names invalid field values before consulting the model', (): void => {
  expect(edit({ width: 0 })).toBe('Width must be greater than 0 m.');
  expect(edit({ depth: Number.NaN })).toBe('Depth needs a finite number.');
  expect(edit({ name: '' })).toBe('Enter a name.');
});
it('explains an edit that pushes a room outside the house footprint', (): void => {
  const reason = edit({ x: room.x + 60 });
  expect(reason).toBe(placementReason(room));
  expect(reason).toContain('inside the house footprint');
});
it('uses object-specific wording for walls, voids and components', (): void => {
  expect(placementReason({ ...room, kind: 'void' })).toContain('slab void');
  expect(placementReason({ ...room, kind: 'component' })).toContain('component');
});

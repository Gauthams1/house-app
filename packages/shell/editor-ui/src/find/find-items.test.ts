import { expect, it } from 'vitest';
import { defaultPreferences, newProject } from '@house/editor-state';
import { referenceVilla } from '@house/project-model';
import { findItems } from './find-items';
const { elements, building } = referenceVilla('Villa');
const villa = { elements, building, activeLevel: 'G' };
const names = (text: string, activeLevel = 'G'): string[] =>
  findItems(text, { ...villa, activeLevel }).elements.map((hit) => hit.element.name);
it('finds an element by its id before everything else', () => {
  const [first] = findItems('d4', villa).elements;
  expect(first?.element.id).toBe('D4');
  expect(first?.floor?.id).toBe('G');
});
it('puts rooms before what stands in them, and the current floor before the others', () => {
  const [ground] = findItems('bedroom', villa).elements;
  const [upstairs] = findItems('bedroom', { ...villa, activeLevel: 'L1' }).elements;
  expect([ground?.element.kind, ground?.floor?.id]).toEqual(['room', 'G']);
  expect([upstairs?.element.kind, upstairs?.floor?.id]).toEqual(['room', 'L1']);
});
it('puts the exact name before rooms that only start with it', () => {
  expect(names('parents bed')[0]).toBe('Parents bed');
  expect(names('parents bed', 'L1')[0]).toBe('Parents bed');
});
it('needs every word, in any order and any case', () => {
  expect(names('BED bedroom 2')).toContain('Bedroom 2 bed');
  expect(names('bed zebra')).toEqual([]);
  expect(names('   ')).toEqual([]);
});
it('finds things by what they are, and looks in the library too', () => {
  const doors = findItems('door', villa);
  expect(doors.elements.some((hit) => hit.element.kind === 'door')).toBe(true);
  expect(findItems('sofa', villa).assets.length).toBeGreaterThan(0);
  expect(findItems('sofa', villa).assets.length).toBeLessThanOrEqual(12);
});
it('ignores accents, and works in a house without floors', () => {
  const file = newProject('Cabin', defaultPreferences);
  const house = {
    elements: file.elements.map((e, i) => (i ? e : { ...e, name: 'Café' })),
    building: undefined,
    activeLevel: 'G',
  };
  const [hit] = findItems('cafe', house).elements;
  expect(hit).toMatchObject({ element: { name: 'Café' }, floor: undefined });
});

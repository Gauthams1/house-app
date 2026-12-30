import { describe, expect, it } from 'vitest';
import { defaultPreferences } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { referenceVilla } from '@house/project-model';
import { movedValues, moveFormat, sofaMove } from './sofa-move';
import type { MovedValue, SofaMove } from './sofa-move';
const part = (e: Partial<Element> & Pick<Element, 'id' | 'kind'>): Element => ({
  name: e.id,
  x: 0,
  y: 0,
  width: 1,
  depth: 1,
  rotation: 0,
  material: 'stone',
  ...e,
});
/** A room of 6 by 4 m with a sofa of 2 by 1 m in its middle. */
const room = part({ id: 'R1', kind: 'room', name: 'Living', width: 6, depth: 4 });
const sofa = part({
  id: 'F1',
  kind: 'furniture',
  name: 'Sofa',
  x: 3,
  y: 2,
  width: 2,
});
const chair = part({ id: 'F2', kind: 'furniture', name: 'Armchair', x: 5.3, y: 3.3 });
const thing = (id: string, x: number, y: number): Element =>
  part({ id, kind: 'furniture', name: 'Table', x, y });
const isUpstairs = (e: Element): boolean => e.levelId !== 'G';
const move = (...elements: Element[]): SofaMove | undefined =>
  sofaMove({ elements: [room, ...elements] }, 'G');
const values = (...elements: Element[]): MovedValue[] | undefined => {
  const found = move(...elements);
  return found && movedValues(found);
};
describe('the sample move of a sofa', () => {
  it('goes 0.50 m to the right when nothing stands there', () => {
    expect(values(sofa)).toEqual([{ label: 'X position', before: 2, after: 2.5 }]);
    expect(move(sofa)).toMatchObject({ room: 'Living', after: { x: 3.5, y: 2 } });
  });
  it('takes the next side when the first one is taken', () => {
    const right = thing('T1', 4.6, 2);
    const left = thing('T2', 1.4, 2);
    const below = thing('T3', 3, 3.2);
    expect(values(sofa, right)?.[0]).toMatchObject({ after: 1.5 });
    expect(values(sofa, right, left)).toEqual([
      { label: 'Y position', before: 1.5, after: 2 },
    ]);
    expect(values(sofa, right, left, below)?.[0]).toMatchObject({ after: 1 });
    expect(move(sofa, right, left, below, thing('T4', 3, 0.8))).toBeUndefined();
  });
  it('stays clear of the walls, but may keep its back against one', () => {
    const corner = { ...sofa, x: 4.7, y: 0.5 };
    expect(values(corner)).toEqual([{ label: 'X position', before: 3.7, after: 3.2 }]);
  });
  it('does not stop in front of a door', () => {
    const opening = { roomId: 'R1', wall: 'east', offset: 1.5, height: 2.1 } as const;
    const door = part({
      id: 'D1',
      kind: 'door',
      x: 6,
      y: 1.5,
      depth: 0.1,
      opening: { ...opening, hinge: 'left', swing: 'in' },
    });
    const near = { ...sofa, x: 3.8 };
    expect(values(near, door)?.[0]).toMatchObject({ after: 2.3 });
    const out = {
      ...door,
      opening: { ...opening, hinge: 'left', swing: 'out' } as const,
    };
    expect(values(near, out)?.[0]).toMatchObject({ after: 3.3 });
  });
});
describe('which seat moves', () => {
  it('moves another seat when there is no sofa with free space', () => {
    expect(move(thing('T1', 3, 2))).toBeUndefined();
    expect(move(chair, sofa)).toMatchObject({ before: { id: 'F1' }, piece: 'sofa' });
    expect(move(chair)).toMatchObject({ before: { id: 'F2' }, piece: 'seat' });
  });
  it('goes by what the library says it is, not by its name', () => {
    const table = { ...sofa, name: 'Table beside the sofa', assetId: 'FUR-003' };
    expect(move(table)).toBeUndefined();
    const settled = { ...sofa, name: 'Old favourite', assetId: 'FUR-001' };
    expect(move(settled)?.before.name).toBe('Old favourite');
  });
  it('leaves a seat outside of every room alone', () => {
    expect(move({ ...sofa, x: 20 })).toBeUndefined();
    expect(sofaMove({ elements: [sofa] }, 'G')).toBeUndefined();
  });
});
describe('which floor comes first', () => {
  const villa = referenceVilla('Villa');
  it('looks on the open floor first and then on the others', () => {
    expect(sofaMove(villa, 'G')?.before.name).toBe('Living sofa');
    expect(sofaMove(villa, 'L1')?.before.name).toBe('Family lounge sofa');
    const found = sofaMove(
      { ...villa, elements: villa.elements.filter(isUpstairs) },
      'G',
    );
    expect(found?.before.levelId).toBe('L1');
  });
  it('shows half a metre also to those who read whole metres', () => {
    const preferences = { ...defaultPreferences, precision: '0' as const };
    expect(moveFormat(preferences).precision).toBe('1');
    expect(moveFormat({ ...preferences, units: 'mm' }).precision).toBe('0');
    expect(moveFormat(defaultPreferences)).toBe(defaultPreferences);
  });
});

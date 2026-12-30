import { expect, it } from 'vitest';
import { building, door, metres, piece } from '../house.test-support';
import { editRefusal } from './edit-refusal';
const room = piece('R1', 'room', { x: 2, y: 2, width: 5, depth: 4 });
const oak = door({ id: 'D1', roomId: 'R1', wall: 'north', offset: 0.5 });
const pine = {
  ...door({ id: 'D2', roomId: 'R1', wall: 'north', offset: 3 }),
  name: 'Pine',
};
const sofa = piece('F1', 'furniture', { x: 5, y: 5, levelId: 'G' });
const elements = [room, oak, pine].map((e) => ({ ...e, levelId: 'G' }));
const around = { elements: [...elements, sofa], building: building() };
const on = (e: typeof oak): typeof oak => ({ ...e, levelId: 'G' });

it('accepts what the model accepts', () => {
  expect(editRefusal({ ...on(oak), width: 1 }, around, metres)).toBe('');
});

it('names the door that is in the way and where it is', () => {
  expect(editRefusal({ ...on(oak), width: 2.7 }, around, metres)).toBe(
    '“Pine” is in the way, at 3.00 m to 3.90 m along this wall.',
  );
});

it('says which border a room or an object has to respect', () => {
  expect(editRefusal({ ...on(room), x: 0 }, around, metres)).toMatch(/inside the house/);
  expect(editRefusal({ ...sofa, x: 40 }, around, metres)).toBe(
    'It has to stay inside the plot.',
  );
});

it('lets an object that stands outside the plot come back, but not go further', () => {
  const lost = { ...around, elements: [{ ...sofa, x: 25 }] };
  expect(editRefusal({ ...sofa, x: 23 }, lost, metres)).toBe('');
  expect(editRefusal({ ...sofa, x: 26 }, lost, metres)).toMatch(/plot/);
});

it('uses the plain reasons for sizes and names first', () => {
  expect(editRefusal({ ...sofa, width: 30 }, around, metres)).toBe(
    'Width can be at most 20.00 m.',
  );
  expect(editRefusal({ ...sofa, name: ' ' }, around, metres)).toBe('Enter a name.');
});

import { describe, expect, it } from 'vitest';
import { building, door, piece } from '../house.test-support';
import { measures } from './measures';
import { rangeOf } from './ranges';
const room = piece('R1', 'room', { x: 2, y: 2, width: 5, depth: 4, height: 3 });
const first = door({ id: 'D1', roomId: 'R1', wall: 'north', offset: 0.5 });
const second = door({ id: 'D2', roomId: 'R1', wall: 'north', offset: 3 }, { sill: 0.4 });
const around = { elements: [room, first, second], building: building() };

describe('a door or window', () => {
  it('grows until the next one, or to the end of the wall', () => {
    expect(rangeOf('width', first, around)).toMatchObject({ lo: 0.4, hi: 2.5 });
    expect(rangeOf('width', second, around)).toMatchObject({ hi: 2 });
    expect(rangeOf('width', second, around).why).toBe('This wall has room for');
  });
  it('may be a slit as a window, and as a door only if it is one already', () => {
    const slit: typeof first = { ...first, kind: 'window' };
    expect(rangeOf('width', slit, around).lo).toBe(0.01);
    expect(rangeOf('width', { ...first, width: 0.3 }, around).lo).toBe(0.3);
  });
  it('slides along the whole wall, seen from either end', () => {
    expect(rangeOf('offset', first, around)).toMatchObject({ lo: 0, hi: 4.1 });
    expect(rangeOf('remaining', first, around)).toMatchObject({ lo: 0, hi: 4.1 });
    expect(measures.remaining.read(first, around.elements)).toBeCloseTo(3.6);
    const moved = measures.remaining.write(first, 0, around.elements);
    expect(moved.opening?.offset).toBeCloseTo(4.1);
  });
  it('stays under the top of its wall', () => {
    expect(rangeOf('openingHeight', second, around).hi).toBeCloseTo(2.59);
    expect(rangeOf('sill', second, around).hi).toBeCloseTo(0.89);
  });
});

describe('a room', () => {
  it('keeps space for its doors and stays inside the house', () => {
    expect(rangeOf('width', room, around)).toEqual({
      why: 'With its doors and windows it can be',
      lo: 3.9,
      hi: 12,
    });
    expect(rangeOf('depth', room, around)).toMatchObject({ lo: 0.01, hi: 10 });
    expect(rangeOf('x', room, around)).toEqual({
      why: 'Inside the house it can be',
      lo: 2,
      hi: 9,
    });
    expect(rangeOf('wallHeight', room, around).lo).toBeCloseTo(2.51);
  });
  it('is only limited by the file format without a building', () => {
    const alone = { elements: [room] };
    expect(rangeOf('width', room, alone)).toMatchObject({ lo: 0.01, hi: 20 });
    expect(rangeOf('x', room, alone)).toMatchObject({ lo: -100, hi: 100 });
  });
});

describe('objects', () => {
  const sofa = piece('F1', 'furniture', { x: 10, y: 10, width: 2, depth: 1 });
  it('stay on the plot, measured at the drawn corner', () => {
    expect(rangeOf('x', sofa, around)).toMatchObject({ lo: 0, hi: 18 });
    expect(rangeOf('y', { ...sofa, rotation: 90 }, around)).toMatchObject({ hi: 28 });
    expect(rangeOf('width', { ...sofa, rotation: 90 }, around).hi).toBe(20);
  });
  it('may stay where they are when they stand outside already', () => {
    expect(rangeOf('x', { ...sofa, x: -3 }, around)).toMatchObject({ lo: -4, hi: 18 });
  });
  it('stay in their room when they are cut into its floor', () => {
    const cut = piece('V1', 'void', { roomId: 'R1', x: 3, y: 3 });
    const range = rangeOf('x', cut, { ...around, elements: [...around.elements, cut] });
    expect(range.lo).toBeCloseTo(2.01);
    expect(range.hi).toBeCloseTo(5.99);
  });
});

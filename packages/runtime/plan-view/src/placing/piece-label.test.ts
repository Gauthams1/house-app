import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import type { Hand } from '@house/editor-react';
import { coverOf, onScreen } from './hand-view';
import { showPiece } from './hold';
import type { Scene } from './hold';
import { PieceLabel } from './PieceLabel';
import { inHand, villaFloor } from './placing.test-support';
const scene = (zoom: number): Scene => ({
  view: {
    size: { width: 900, height: 700 },
    frame: { minX: 0, minY: 0, width: 28, depth: 36 },
    ...{ zoom, pan: { x: 0, y: 0 } },
  },
  ...{ floor: villaFloor, finish: 'stone' },
  length: (n) => `${n.toFixed(2)} m`,
});
function label(hand: Hand, zoom = 4): string {
  const at = { x: 23, y: 27 };
  const { element } = showPiece(hand, { at, turned: 0, mode: 'free' }, scene(zoom));
  if (!element) return 'nothing in hand';
  const box = onScreen(scene(zoom).view, coverOf(element));
  const { length } = scene(zoom);
  return renderToStaticMarkup(createElement(PieceLabel, { element, box, length }));
}
const words = (markup: string): string[] =>
  [...markup.matchAll(/>([^<]+)</g)].map(([, text = '']) => text);
it('writes name and size on the piece', () => {
  expect(words(label(inHand('room', 5, 4)))).toEqual(['New room', '5.00 × 4.00 m']);
  expect(words(label({ ...inHand('component', 4, 2), item: 'canopy' }))).toEqual([
    ...['Canopy', '4.00 × 2.00 m'],
  ]);
});
it('gives the length alone for walls and railings', () => {
  expect(words(label(inHand('wall', 3, 0.2)))).toEqual(['Wall', '3.00 m']);
});
it('moves below a piece that is too small on the screen for its words', () => {
  expect(label(inHand('room', 5, 4))).not.toContain('beside');
  expect(label(inHand('room', 5, 4), 0.8)).toContain('beside');
});
it('leaves doors and library items without words', () => {
  expect(label(inHand('door', 0.9, 0.1))).toBe('');
  expect(label({ ...inHand('asset', 1, 1), item: 'FUR-001' })).toBe('');
});

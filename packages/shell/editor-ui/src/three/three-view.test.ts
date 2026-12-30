import { createElement } from 'react';
import type { ContextType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { defaultLayout, PanelContext } from '@house/panel-system';
import type { BuildingView, CameraShot, SpatialViewState } from '@house/scene';
import { imageName } from '../render-studio/useImageExport';
import { namedViews } from './named-views';
import { threeHint } from './three-hint';
import type { HintState } from './three-hint';
import { lastVisit, rememberVisit } from './three-session';
import { ThreeFault } from './ThreeMessage';
import { emptiness } from './ThreeStage';
import { neighbourView, ViewRow } from './ViewRow';
/** The row as it is drawn. In full canvas there is none. */
function row(value: BuildingView, plot = true, focused = false): string {
  const panels = {
    layout: defaultLayout,
    dispatch: vi.fn(),
    focused,
    activeSide: null,
    toggleFocus: vi.fn(),
  } as unknown as ContextType<typeof PanelContext>;
  const views = createElement(ViewRow, { value, plot, change: vi.fn(), fit: vi.fn() });
  return renderToStaticMarkup(
    createElement(PanelContext.Provider, { value: panels }, views),
  );
}
const count = (text: string, part: string): number => text.split(part).length - 1;
it('offers eight views as one choice with one tab stop', () => {
  const html = row('stacked');
  expect(count(html, 'role="radio"')).toBe(8);
  expect(count(html, 'aria-checked="true"')).toBe(1);
  expect(count(html, 'tabindex="0"')).toBe(1);
  expect(html).toMatch(/aria-checked="true" aria-label="Whole house"[^>]*tabindex="0"/i);
  for (const { name } of namedViews) expect(html).toContain(`aria-label="${name}"`);
});
it('hides the row in full canvas', () => {
  expect(row('exterior', true, true)).toBe('');
});
it('goes round with the arrow keys and passes the site when there is no plot', () => {
  expect(neighbourView('exterior', -1, true)).toBe('roof');
  expect(neighbourView('roof', 1, true)).toBe('exterior');
  expect(neighbourView('section', 1, true)).toBe('site');
  expect(neighbourView('section', 1, false)).toBe('stacked');
  expect(neighbourView('stacked', -1, false)).toBe('section');
  expect(row('exterior', false)).toMatch(/data-view="site"[^>]*disabled=""/);
});
const calm: HintState = {
  mode: 'orbit',
  view: 'section',
  width: 1000,
  message: '',
  loading: 0,
  missing: 0,
  drawn: true,
};
it('says what a drag does, and only names the view when there is little room', () => {
  expect(threeHint(calm)).toBe('Drag to orbit, right-drag to pan, scroll to zoom.');
  expect(threeHint({ ...calm, mode: 'move' })).toMatch(/^Drag an element to move it\./);
  expect(threeHint({ ...calm, width: 700 })).toBe('Drag to orbit.');
  expect(threeHint({ ...calm, width: 400 })).toBe('North–south section');
  expect(threeHint({ ...calm, drawn: false })).toBe('North–south section');
});
it('puts news before the hint: a move, then loading, then missing files', () => {
  const news = {
    ...calm,
    message: 'X 1.00 m, Y 2.00 m. Escape puts it back.',
    loading: 3,
  };
  expect(threeHint(news)).toBe(news.message);
  expect(threeHint({ ...news, width: 400 })).toBe('X 1.00 m, Y 2.00 m.');
  expect(threeHint({ ...calm, loading: 3 })).toBe('Loading furniture…');
  expect(threeHint({ ...calm, missing: 1 })).toMatch(/^A model file is missing\./);
  expect(threeHint({ ...calm, missing: 3, width: 700 })).toBe(
    '3 model files are missing.',
  );
});
it('remembers view and camera per project', () => {
  const shot = { view: 'roof' } as CameraShot;
  expect(lastVisit('a')).toEqual({ view: 'exterior' });
  rememberVisit('a', { view: 'roof', shot: undefined });
  rememberVisit('a', { shot });
  expect(lastVisit('a')).toEqual({ view: 'roof', shot });
  expect(lastVisit('b')).toEqual({ view: 'exterior' });
});
it('names an image after project and view, without signs that files cannot have', () => {
  expect(imageName('Villa 3/4: north, Exterior')).toBe('Villa 3 4  north, Exterior.png');
});
it('knows when there is nothing to show', () => {
  const room = { id: 'R', kind: 'room', levelId: 'G' };
  const state = (part: object): SpatialViewState =>
    ({ elements: [room], building: {}, activeLevel: 'L1', ...part }) as never;
  expect(emptiness(state({ elements: [], buildingView: 'exterior' }))).toBe('house');
  expect(emptiness(state({ buildingView: 'active' }))).toBe('floor');
  expect(emptiness(state({ buildingView: 'exterior' }))).toBeUndefined();
  expect(emptiness(state({ buildingView: 'active', activeLevel: 'G' }))).toBeUndefined();
});
it('offers a lower quality only when memory was the reason', () => {
  const buttons = (fault: 'webgl' | 'memory'): string[] =>
    [
      ...renderToStaticMarkup(
        createElement(ThreeFault, { fault, retry: vi.fn(), simplify: vi.fn() }),
      ).matchAll(/<button[^>]*>([^<]+)</g),
    ].map(([, text = '']) => text);
  expect(buttons('webgl')).toEqual(['Show plan', 'Try again']);
  expect(buttons('memory')).toEqual(['Show plan', 'Try again', 'Use Fast quality']);
});

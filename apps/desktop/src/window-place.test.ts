import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { BrowserWindow, Rectangle } from 'electron';
import { beforeEach, expect, it, vi } from 'vitest';
import { keepPlace, openingPlace } from './window-place';
const laptop = { x: 0, y: 33, width: 1512, height: 874 };
const beside = { x: 1512, y: 0, width: 2560, height: 1415 };
const areas = vi.hoisted((): Rectangle[] => []);
/** The screen that shows most of the window, or else the first one, as Electron does it. */
function matching(window: Rectangle): { workArea: Rectangle } {
  const holds = (area: Rectangle): boolean =>
    window.x < area.x + area.width && window.x + window.width > area.x;
  return { workArea: areas.find(holds) ?? areas[0] ?? laptop };
}
vi.mock('electron', () => ({
  screen: {
    getPrimaryDisplay: (): object => ({ workArea: areas[0] }),
    getAllDisplays: (): object[] => areas.map((workArea) => ({ workArea })),
    getDisplayMatching: matching,
  },
}));
const left = { x: 1700, y: 100, width: 1900, height: 1200 };
let path = '';
/** Closes a window that is at this place now. */
function close(bounds: Rectangle, { maximized = false, full = false } = {}): void {
  let closes = (): void => undefined;
  const window = {
    on: (_event: string, listener: () => void): void => {
      closes = listener;
    },
    getNormalBounds: (): Rectangle => bounds,
    isMaximized: (): boolean => maximized,
    isFullScreen: (): boolean => full,
  };
  keepPlace(window as unknown as BrowserWindow, path);
  closes();
}
beforeEach(() => {
  areas.splice(0, areas.length, laptop, beside);
  path = join(mkdtempSync(join(tmpdir(), 'place-')), 'place.json');
});
it('opens in the middle the first time, and no larger than the screen', () => {
  expect(openingPlace(path)).toEqual({ width: 1280, height: 850, maximized: false });
  areas[0] = { ...laptop, width: 1280, height: 745 };
  expect(openingPlace(path)).toEqual({ width: 1280, height: 745, maximized: false });
});
it('opens where it was left, also when it filled the screen or hung over its edge', () => {
  close(left, { maximized: true });
  expect(openingPlace(path)).toEqual({ ...left, maximized: true });
  const over = { x: -400, y: 500, width: 1000, height: 700 };
  close(over);
  expect(openingPlace(path)).toEqual({ ...over, maximized: false });
});
it('leaves full screen behind', () => {
  close(left, { maximized: true, full: true });
  expect(openingPlace(path)).toEqual({ ...left, maximized: false });
});
it('comes onto the screen that is there when its own is gone', () => {
  close(left);
  areas.pop();
  const whole = { x: 0, y: 33, width: 1512, height: 874 };
  expect(openingPlace(path)).toEqual({ ...whole, maximized: false });
  close({ x: 3000, y: -900, width: 900, height: 700 });
  expect(openingPlace(path)).toMatchObject({ x: 612, y: 33, width: 900, height: 700 });
});
it.each([
  ['a sliver at the side', { x: 1400, y: 60 }, { x: 512, y: 60 }],
  ['a title bar below the edge', { x: 40, y: 900 }, { x: 40, y: 207 }],
  ['a title bar above the edge', { x: 40, y: -20 }, { x: 40, y: 33 }],
])('brings back a window that nobody could take hold of: %s', (_what, at, back) => {
  areas.pop();
  close({ ...at, width: 1000, height: 700 });
  expect(openingPlace(path)).toMatchObject({ ...back, width: 1000, height: 700 });
});
it.each(['', '[]', '{"x":1}', JSON.stringify({ ...left, width: 20, maximized: false })])(
  'opens as the first time when what was kept is unusable: %s',
  (text) => {
    writeFileSync(path, text);
    expect(openingPlace(path)).toEqual({ width: 1280, height: 850, maximized: false });
  },
);
it('goes on closing when the place cannot be kept', () => {
  const said = vi.spyOn(console, 'error').mockReturnValue();
  path = join(path, 'no folder', 'place.json');
  close(left);
  expect(said).toHaveBeenCalledOnce();
  expect(() => readFileSync(path)).toThrow();
});

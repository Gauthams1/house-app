import { describe, expect, it } from 'vitest';
import type { LayoutAction, TrayLayout } from '../contracts/panels';
import {
  defaultLayout,
  layoutAfter,
  panelShown,
  sideOf,
  trayOpen,
  withGuest,
} from './tray-layout';
import { panels } from './tray.test-support';
const start = defaultLayout(panels);
/** The trays after some actions, one after the other. */
function after(actions: LayoutAction[], narrow = false, from = start): TrayLayout {
  return actions.reduce((layout, action) => layoutAfter(layout, action, narrow), from);
}
const open = (id: string): LayoutAction => ({ type: 'open', id });
describe('trays beside a wide drawing', () => {
  it('start with every panel on its side, the first one in front', () => {
    expect(start.left).toMatchObject({ active: 'model', width: 288, mode: 'dock' });
    expect(start.right.tabs).toEqual(['properties', 'issues', 'assistant']);
    expect(panelShown(start, 'model', false)).toBe(true);
    expect(panelShown(start, 'build', false)).toBe(false);
  });
  it('open the tray of a panel that somebody needs, and leave the other one alone', () => {
    const hidden = after([{ type: 'hide', side: 'left' }]);
    expect(trayOpen(hidden, 'left', false)).toBe(false);
    const shown = after([open('assets')], false, hidden);
    expect(shown.left).toMatchObject({ active: 'assets', mode: 'dock' });
    expect(shown.right).toBe(start.right);
  });
  it('keep a floating tray floating while its panels change', () => {
    const float = after([{ type: 'float', side: 'right' }, open('issues')]);
    expect(float.right).toMatchObject({ active: 'issues', mode: 'float' });
    expect(after([{ type: 'dock', side: 'right' }], false, float).right.mode).toBe(
      'dock',
    );
  });
  it('do not come back only because something was selected', () => {
    const hidden = after([{ type: 'hide', side: 'right' }, open('build')]);
    const next = after([{ type: 'follow', id: 'properties' }], false, hidden);
    expect(next.right).toMatchObject({ active: 'properties', mode: 'hidden' });
  });
  it('leave a list alone that somebody is working through', () => {
    const follow: LayoutAction = { type: 'follow', id: 'properties', unless: 'issues' };
    const active = (id: string): string => after([open(id), follow]).right.active;
    expect([active('issues'), active('assistant')]).toEqual(['issues', 'properties']);
    const narrow = after([open('issues'), open('model'), follow], true);
    expect([narrow.open, narrow.right.active]).toEqual(['left', 'issues']);
  });
  it('go back to another panel when one is left', () => {
    const library = after([open('assets')]);
    expect(after([{ type: 'leave', id: 'assets' }], false, library).left.active).toBe(
      'model',
    );
  });
  it('ignore panels they do not know, and keep widths within bounds', () => {
    expect(after([open('missing')])).toBe(start);
    const wide = after([{ type: 'resize', side: 'left', width: 900 }]);
    const slim = after([{ type: 'resize', side: 'left', width: 1 }]);
    expect([wide.left.width, slim.left.width]).toEqual([400, 220]);
  });
});
describe('moving a panel to the other tray', () => {
  const move: LayoutAction = { type: 'move', id: 'model', side: 'right' };
  it('puts it last there and in front, and turns its old tray to the next panel', () => {
    const next = after([move]);
    expect(next.right.tabs).toEqual(['properties', 'issues', 'assistant', 'model']);
    expect(next.right.active).toBe('model');
    expect(next.left).toMatchObject({ tabs: ['build', 'assets'], active: 'build' });
    expect(sideOf(next, 'model')).toBe('right');
  });
  it('keeps the panel in front when another one moves away', () => {
    const next = after([{ type: 'move', id: 'assets', side: 'right' }]);
    expect(next.left.active).toBe('model');
  });
  it('brings back a tray that was put away', () => {
    expect(after([{ type: 'hide', side: 'right' }, move]).right.mode).toBe('dock');
    expect(after([move], true).open).toBe('right');
  });
  it('leaves at least one panel in each tray', () => {
    const away = (id: string): LayoutAction => ({ type: 'move', id, side: 'right' });
    expect(after([away('model'), away('build'), away('assets')]).left.tabs).toEqual([
      'assets',
    ]);
  });
});
describe('trays in a narrow window', () => {
  it('open one at a time', () => {
    expect(trayOpen(start, 'right', true)).toBe(true);
    expect(trayOpen(start, 'left', true)).toBe(false);
    const build = after([open('build')], true);
    expect([trayOpen(build, 'left', true), trayOpen(build, 'right', true)]).toEqual([
      true,
      false,
    ]);
  });
  it('close when the icon of the panel on screen is pressed again', () => {
    const toggle: LayoutAction = { type: 'toggle', id: 'properties' };
    expect(after([toggle], true).open).toBeNull();
    expect(after([toggle, toggle], true).open).toBe('right');
    expect(after([{ type: 'toggle', id: 'issues' }], true).open).toBe('right');
  });
  it('stay as they are for a selection, which only turns to its panel', () => {
    const follow: LayoutAction = { type: 'follow', id: 'properties' };
    const listed = after([open('assistant'), open('model'), follow], true);
    expect([listed.open, listed.right.active]).toEqual(['left', 'properties']);
    expect(after([open('assistant'), follow], true).open).toBe('right');
    expect(after([{ type: 'hide', side: 'right' }, follow], true).open).toBeNull();
  });
  it('turn to the other tray when a panel is left', () => {
    const next = after([open('assets'), { type: 'leave', id: 'assets' }], true);
    expect(next.open).toBe('right');
  });
  it('remember how they stand in a wide window', () => {
    const wide = after([
      { type: 'float', side: 'right' },
      { type: 'hide', side: 'left' },
    ]);
    const back = after([open('model'), { type: 'hide', side: 'left' }], true, wide);
    expect([back.left.mode, back.right.mode]).toEqual(['hidden', 'float']);
  });
});
describe('a guest in the right tray', () => {
  it('has an open tray, and no panel is in front of it', () => {
    const hidden = after([{ type: 'hide', side: 'right' }]);
    const float = after([{ type: 'float', side: 'right' }]);
    expect(withGuest(hidden, false).right.mode).toBe('dock');
    expect(withGuest(float, false).right.mode).toBe('float');
    for (const { id } of panels.slice(3))
      expect(panelShown(withGuest(start, false), id, false)).toBe(false);
  });
  it('takes the place of the other tray in a narrow window', () => {
    const left = after([open('assets')], true);
    expect(withGuest(left, true)).toMatchObject({ open: 'right', left: left.left });
    expect(withGuest(after([{ type: 'hide', side: 'left' }], true), true).open).toBe(
      'right',
    );
  });
});

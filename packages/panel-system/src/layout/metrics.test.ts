import { describe, expect, it } from 'vitest';
import type { PanelLayout } from '../contracts/panels';
import { isOverlay, maximumWidth, panelVisible } from './panel-metrics';
import { resizedWidth } from './resize-keys';
const layout: PanelLayout = {
  version: 1,
  left: 'model',
  right: 'properties',
  placement: { model: 'left', properties: 'right' },
  pinned: { left: true, right: true },
  widths: { left: 400, right: 400 },
};
describe('canvas protection and keyboard resizing', () => {
  it('uses overlays in narrow containers and preserves a canvas budget at desktop width', () => {
    expect(isOverlay(layout, 'left', 1024)).toBe(false);
    expect(isOverlay(layout, 'right', 1024)).toBe(false);
    expect(isOverlay(layout, 'right', 1280)).toBe(false);
    expect(isOverlay(layout, 'right', 1440)).toBe(false);
    expect(maximumWidth(layout, 'left', 1280)).toBe(336);
  });
  it('preserves 480px with one compact dock and both wide docks', () => {
    expect(maximumWidth(layout, 'right', 900)).toBe(292);
    expect(1280 - 128 - 2 * maximumWidth(layout, 'left', 1280)).toBe(480);
    expect(panelVisible(layout, 'left', 900, 'right')).toBe(false);
    expect(panelVisible(layout, 'right', 900, 'right')).toBe(true);
    expect(panelVisible(layout, 'left', 900, null)).toBe(false);
    expect(panelVisible(layout, 'left', 1440, null)).toBe(true);
    expect(layout.left).toBe('model');
  });
  it('does not reserve a hidden or unpinned opposite panel', () => {
    const overlay = { ...layout, pinned: { left: false, right: true } };
    expect(isOverlay(overlay, 'right', 1280)).toBe(false);
    expect(maximumWidth({ ...layout, right: null }, 'left', 1280)).toBe(400);
  });
  it('grows toward the canvas on either side and supports bounds/large steps', () => {
    expect(resizedWidth('ArrowRight', 'left', 272, false)).toBe(282);
    expect(resizedWidth('ArrowLeft', 'right', 304, true)).toBe(344);
    expect(resizedWidth('Home', 'right', 304, false)).toBe(220);
    expect(resizedWidth('End', 'left', 272, false)).toBe(400);
    expect(resizedWidth('Tab', 'left', 272, false)).toBeNull();
  });
});

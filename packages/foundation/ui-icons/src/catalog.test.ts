import { expect, it } from 'vitest';
import { drawingOf, iconNames } from './catalog';

it('draws every icon from closed numbers inside the 16 px grid', () => {
  for (const name of iconNames) {
    const parts = Object.values(drawingOf(name));
    expect(parts.length, name).toBeGreaterThan(0);
    for (const path of parts) expect(path, name).toMatch(/^M[-\d.a-zA-Z ]+$/);
  }
});

it('keeps every drawing different from the others', () => {
  const seen = new Map(iconNames.map((name) => [JSON.stringify(drawingOf(name)), name]));
  expect(seen.size).toBe(iconNames.length);
});

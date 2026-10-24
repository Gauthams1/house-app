import { expect, it } from 'vitest';
import { applyBuildingCommand as apply } from '../building/building-commands';
import { parseProject, projectFileSchema } from '../project-file';
import { component, fixture } from './fixtures.test-support';
import { elementOffset } from './geometry';
const attach = { type: 'attach', id: 'child', hostId: 'host', frame: 'origin' } as const;

it('preserves world placement, follows host translation/rotation and survives persistence', () => {
  const a = apply(fixture(), attach);
  const moved = apply(a, {
    type: 'element',
    element: { ...component('host'), x: 5, rotation: 90 },
  });
  expect(moved.elements[1]).toMatchObject({ x: 4, y: 4, rotation: 90 });
  expect(parseProject(JSON.stringify(moved))).toEqual(moved);
  expect(a.elements[1]).toMatchObject({ x: 4, y: 4, rotation: 0 });
});
it('supports top-face offsets and follows host height edits', () => {
  const a = apply(fixture(), {
    ...attach,
    frame: 'top',
    local: { x: 0, y: 0, z: 0.05, rotation: 0 },
  });
  expect(elementOffset(a.elements[1] ?? component('x'))).toBeCloseTo(0.25);
  const b = apply(a, { type: 'element', element: { ...component('host'), height: 1 } });
  expect(b.elements[1]?.elevationOffset).toBeCloseTo(1.05);
});
it('rebases an attached instance when directly moved, and detaches without moving', () => {
  const a = apply(fixture(), attach);
  const b = apply(a, {
    type: 'element',
    element: {
      ...a.elements[1],
      ...component('child', 'solar'),
      x: 5,
      attachment: a.elements[1]?.attachment,
    },
  });
  const c = apply(b, { type: 'detach', id: 'child' });
  expect(b.elements[1]?.attachment?.local.x).toBe(2);
  expect(c.elements[1]).toMatchObject({ x: 5, y: 3 });
  expect(c.elements[1]?.attachment).toBeUndefined();
});
it('blocks deleting hosts, but allows atomic detach then delete', () => {
  const a = apply(fixture(), attach);
  expect(() => apply(a, { type: 'delete-element', id: 'host' })).toThrow(
    'Detach or rehost',
  );
  expect(
    apply(a, {
      type: 'batch',
      commands: [
        { type: 'detach', id: 'child' },
        { type: 'delete-element', id: 'host' },
      ],
    }).elements,
  ).toHaveLength(1);
  expect(a.elements).toHaveLength(2);
});
it.each(['solar', 'light', 'gate', 'railing'] as const)(
  'supports %s as an attached component',
  (type) => {
    const f = fixture();
    f.elements[1] = component('child', type);
    expect(apply(f, attach).elements[1]?.attachment?.hostId).toBe('host');
  },
);
it('does not silently accept inconsistent imported cached coordinates', () => {
  const a = apply(fixture(), attach);
  const child = a.elements[1];
  if (child) child.x += 1;
  expect(projectFileSchema.safeParse(a).success).toBe(false);
});

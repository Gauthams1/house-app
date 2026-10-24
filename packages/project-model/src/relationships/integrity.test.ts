import { expect, it } from 'vitest';
import { applyBuildingCommand as apply } from '../building/building-commands';
import { fixture, component } from './fixtures.test-support';
import { parseProject } from '../project-file';
import { resolveAttachments } from './evaluate';
const attach = { type: 'attach', id: 'child', hostId: 'host', frame: 'origin' } as const;

it('rejects missing hosts, self hosts and cycles without mutating source', () => {
  expect(() => apply(fixture(), { ...attach, hostId: 'missing' })).toThrow();
  expect(() => apply(fixture(), { ...attach, hostId: 'child' })).toThrow();
  const a = apply(fixture(), attach);
  expect(() => apply(a, { ...attach, id: 'host', hostId: 'child' })).toThrow('cycle');
  expect(a.elements[0]?.attachment).toBeUndefined();
});
it('rejects attachments across floors and site/building anchors', () => {
  const a = fixture();
  a.elements[1] = {
    ...component('child'),
    architecture: { type: 'planting', offset: 0, anchor: 'site' },
  };
  expect(() => apply(a, attach)).toThrow('anchors');
  const b = apply(fixture(), { type: 'level-add', kind: 'upper' });
  b.elements[1] = { ...component('child'), levelId: 'L1' };
  expect(() => apply(b, attach)).toThrow('same level');
});
it('remaps copied hosts while keeping original attachment identities', () => {
  const a = apply(fixture(), attach);
  const b = apply(a, { type: 'level-copy', id: 'G' });
  const copies = b.elements.filter((e) => e.levelId === 'L1');
  expect(copies[1]?.attachment?.hostId).toBe(copies[0]?.id);
  expect(b.elements[1]?.attachment?.hostId).toBe('host');
  expect(parseProject(JSON.stringify(b))).toEqual(b);
});
it('resolves nested descendants regardless of array ordering', () => {
  const a = fixture();
  a.elements.push(component('leaf', 'light'));
  const b = apply(apply(a, attach), { ...attach, id: 'leaf', hostId: 'child' });
  expect(resolveAttachments([...b.elements].reverse())).toEqual(
    [...b.elements].reverse(),
  );
  const c = apply(b, { type: 'element', element: { ...component('host'), x: 6 } });
  expect(c.elements[2]?.x).toBe(6);
});
it('accepts legacy files unchanged and rolls back failing batches', () => {
  const a = fixture();
  expect(parseProject(JSON.stringify(a))).toEqual(a);
  expect(() =>
    apply(a, {
      type: 'batch',
      commands: [attach, { ...attach, id: 'host', hostId: 'child' }],
    }),
  ).toThrow();
  expect(a).toEqual(fixture());
});

it('rejects unknown top heights instead of pretending the host top is its base', () => {
  const a = fixture();
  a.elements[0] = { ...component('host'), height: undefined };
  expect(() => apply(a, { ...attach, frame: 'top' })).toThrow('host height');
});

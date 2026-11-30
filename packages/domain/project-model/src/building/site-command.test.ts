import { expect, it } from 'vitest';
import { applyBuildingCommand } from './building-commands';
import { referenceVilla } from '../reference-villa';

const golden = { ground: 'desert', timeOfDay: 'golden', haze: 0.25 } as const;
const withSite = (): ReturnType<typeof referenceVilla> =>
  applyBuildingCommand(referenceVilla('V'), { type: 'site', site: golden });

it('changes ground and time of day through a command, without touching elements', (): void => {
  const file = withSite();
  const next = applyBuildingCommand(file, {
    type: 'site',
    site: { ground: 'grass', timeOfDay: 'dusk', haze: 0.6 },
  });
  expect(next.building?.site).toEqual({ ground: 'grass', timeOfDay: 'dusk', haze: 0.6 });
  expect(next.elements).toEqual(file.elements);
  expect(file.building?.site?.timeOfDay).toBe('golden');
});
it('rejects an unknown time of day or out-of-range haze', (): void => {
  const file = withSite();
  const bad =
    (site: unknown): (() => void) =>
    () =>
      applyBuildingCommand(file, { type: 'site', site } as never);
  expect(bad({ ground: 'grass', timeOfDay: 'night', haze: 0 })).toThrow();
  expect(bad({ ground: 'grass', timeOfDay: 'dusk', haze: 2 })).toThrow();
});
it('keeps legacy projects without a site unchanged', (): void => {
  expect(referenceVilla('V').building?.site).toBeUndefined();
});

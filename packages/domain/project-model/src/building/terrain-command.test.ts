import { expect, it } from 'vitest';
import { applyBuildingCommand } from './building-commands';
import { referenceVilla } from '../reference-villa';

const base = { ground: 'desert', timeOfDay: 'golden', haze: 0.25 } as const;
const hilly = { ...base, terrain: { undulation: 0.6, mountains: true } };

it('stores terrain settings through the existing site command', (): void => {
  const file = referenceVilla('V');
  const next = applyBuildingCommand(file, { type: 'site', site: hilly });
  expect(next.building?.site?.terrain).toEqual({ undulation: 0.6, mountains: true });
  expect(next.elements).toEqual(file.elements);
  expect(file.building?.site).toBeUndefined();
});
it('keeps a site without terrain valid and unchanged', (): void => {
  const next = applyBuildingCommand(referenceVilla('V'), { type: 'site', site: base });
  expect(next.building?.site).toEqual(base);
  expect(next.building?.site?.terrain).toBeUndefined();
});
it('rejects out-of-range undulation, wrong types and unknown terrain keys', (): void => {
  const file = referenceVilla('V');
  const bad = (terrain: unknown): (() => void) => {
    return (): void => {
      applyBuildingCommand(file, {
        type: 'site',
        site: { ...base, terrain },
      } as never);
    };
  };
  expect(bad({ undulation: 1.5, mountains: false })).toThrow();
  expect(bad({ undulation: -0.1, mountains: false })).toThrow();
  expect(bad({ undulation: 0.5, mountains: 'yes' })).toThrow();
  expect(bad({ undulation: 0.5, mountains: true, extra: 1 })).toThrow();
  expect(bad({ undulation: 0.5 })).toThrow();
});

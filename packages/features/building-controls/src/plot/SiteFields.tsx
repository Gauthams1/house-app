import type { ReactElement } from 'react';
import { useBuildingCommand } from '@house/editor-react';
import type { Building, Site } from '@house/project-model';
import { Choice } from './Choice';
import { ShareField } from './MeasureField';
const fallback: Site = { ground: 'grass', timeOfDay: 'golden', haze: 0 };
const flat = { undulation: 0, mountains: false };
const grounds = [
  { id: 'grass' as const, label: 'Lawn' },
  { id: 'desert' as const, label: 'Desert sand' },
];
const times = [
  { id: 'golden' as const, label: 'Golden hour' },
  { id: 'midday' as const, label: 'Midday' },
  { id: 'dusk' as const, label: 'Dusk' },
];
const ridges = [
  { id: 'off' as const, label: 'None' },
  { id: 'on' as const, label: 'In the distance' },
];
/** What surrounds the house in 3D: ground, light, haze and mountains. */
export function SiteFields({ building }: { building: Building }): ReactElement {
  const command = useBuildingCommand();
  const site = building.site ?? fallback;
  const terrain = site.terrain ?? flat;
  const set = (change: Partial<Site>): string =>
    command({ type: 'site', site: { ...site, ...change } }, true);
  return (
    <>
      <Choice
        label="Ground surface"
        value={building.site?.ground ?? 'grass'}
        options={grounds}
        change={(ground) => set({ ground })}
      />
      <Choice
        label="Time of day in 3D"
        value={building.site?.timeOfDay}
        options={times}
        change={(timeOfDay) => set({ timeOfDay })}
      />
      <Choice
        label="Mountains"
        value={terrain.mountains ? 'on' : 'off'}
        options={ridges}
        change={(ridge) => set({ terrain: { ...terrain, mountains: ridge === 'on' } })}
      />
      <div className="build-pair">
        <ShareField label="Haze" value={site.haze} set={(haze) => set({ haze })} />
        <ShareField
          label="Uneven ground"
          value={terrain.undulation}
          set={(undulation) => set({ terrain: { ...terrain, undulation } })}
        />
      </div>
    </>
  );
}

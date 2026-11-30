import type { ReactElement } from 'react';
import { useWorkspace, useBuildingCommand } from '@house/editor-react';
import type { Site } from '@house/project-model';
import { ChoiceGroup, CommitNumber, Disclosure } from '@house/ui';
import { TerrainFields } from './TerrainFields';

type Time = Site['timeOfDay'] | 'none';
const fallback: Site = { ground: 'grass', timeOfDay: 'golden', haze: 0 };
const grounds = [
  { id: 'grass' as const, label: 'Lawn' },
  { id: 'desert' as const, label: 'Desert sand' },
];
const times: { id: Time; label: string }[] = [
  { id: 'golden', label: 'Golden hour' },
  { id: 'midday', label: 'Midday' },
  { id: 'dusk', label: 'Dusk' },
];
function SiteNote({ saved }: { saved: boolean }): ReactElement {
  return (
    <p>
      {saved
        ? 'Ground and lighting are saved with the project. Camera moves are not.'
        : 'Legacy lighting. Choose a time of day to switch to site lighting.'}
    </p>
  );
}
export function SiteFields(): ReactElement | null {
  const { building, readOnly } = useWorkspace();
  const command = useBuildingCommand();
  if (!building) return null;
  const site = building.site;
  const apply = (next: Site): void => {
    command({ type: 'site', site: next });
  };
  const time: Time = site?.timeOfDay ?? 'none';
  return (
    <Disclosure summary={<> Site & environment </>}>
      <fieldset disabled={readOnly} className="fields">
        <ChoiceGroup
          label="Ground surface"
          value={site?.ground ?? 'grass'}
          options={grounds}
          change={(ground): void => {
            apply({ ...(site ?? fallback), ground });
          }}
        />
        <ChoiceGroup
          label="Time of day"
          value={time}
          options={times}
          change={(timeOfDay): void => {
            if (timeOfDay !== 'none') apply({ ...(site ?? fallback), timeOfDay });
          }}
        />
        <CommitNumber
          label="Haze (0 clear – 1 heavy)"
          value={site?.haze ?? 0}
          commit={(haze): string =>
            command({ type: 'site', site: { ...(site ?? fallback), haze } }, true)
          }
        />
        <TerrainFields site={site ?? fallback} command={command} />
        <SiteNote saved={Boolean(site)} />
      </fieldset>
    </Disclosure>
  );
}

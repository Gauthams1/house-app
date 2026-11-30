import type { ReactElement } from 'react';
import type { BuildingCommand, Site } from '@house/project-model';
import { ChoiceGroup, CommitNumber } from '@house/ui';

type Terrain = NonNullable<Site['terrain']>;
type Ridge = 'on' | 'off';
const ridges: { id: Ridge; label: string }[] = [
  { id: 'off', label: 'No mountains' },
  { id: 'on', label: 'Distant mountains' },
];
const flat: Terrain = { undulation: 0, mountains: false };
interface Props {
  site: Site;
  command: (command: BuildingCommand, inline?: boolean) => string;
}
/** Ground undulation and mountain backdrop; both optional, absent means flat and no ridge. */
export function TerrainFields({ site, command }: Props): ReactElement {
  const terrain = site.terrain ?? flat;
  return (
    <>
      <CommitNumber
        label="Ground undulation (0 flat – 1 rolling)"
        value={terrain.undulation}
        commit={(undulation): string =>
          command(
            { type: 'site', site: { ...site, terrain: { ...terrain, undulation } } },
            true,
          )
        }
      />
      <ChoiceGroup
        label="Mountain backdrop"
        value={terrain.mountains ? 'on' : 'off'}
        options={ridges}
        change={(ridge): void => {
          command({
            type: 'site',
            site: { ...site, terrain: { ...terrain, mountains: ridge === 'on' } },
          });
        }}
      />
    </>
  );
}

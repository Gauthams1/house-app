import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { useBuildingCommand } from '@house/editor-react';
import { CommitNumber, Input, Disclosure } from '@house/ui';
export function LevelProperties(): ReactElement | null {
  const { building, activeLevel } = useWorkspace();
  const command = useBuildingCommand();
  const level = building?.levels.find((l): boolean => l.id === activeLevel);
  if (!level) return null;
  return (
    <Disclosure summary={<> Floor properties </>}>
      <label>
        Floor name
        <Input
          key={level.name}
          defaultValue={level.name}
          onBlur={(e): void => {
            if (e.target.value !== level.name)
              command({ type: 'level-edit', level: { ...level, name: e.target.value } });
          }}
        />
      </label>
      {(['elevation', 'height'] as const).map((key): ReactElement => (
        <CommitNumber
          key={key}
          label={`${key} (m)`}
          value={level[key]}
          commit={(n): string =>
            command({ type: 'level-edit', level: { ...level, [key]: n } }, true)
          }
        />
      ))}
    </Disclosure>
  );
}

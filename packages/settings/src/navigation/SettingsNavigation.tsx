import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { settingsNavigation } from '../registry/settings-groups';
import { settingsSections } from '../registry/settings-data';
import { developerSections } from '../registry/developer-sections';
interface Props {
  tab: string;
  select: (id: string) => void;
  developerMode: boolean;
}
export function SettingsNavigation({ tab, select, developerMode }: Props): ReactElement {
  const groups = developerMode
    ? [
        ...settingsNavigation,
        { title: 'Developer', ids: developerSections.map((s) => s.id) },
      ]
    : settingsNavigation;
  return (
    <nav className="settings-nav" aria-label="Settings sections">
      {groups.map((group): ReactElement => (
        <div key={group.title}>
          <p className="eyebrow">{group.title}</p>
          {[...settingsSections, ...developerSections]
            .filter((item): boolean => group.ids.includes(item.id))
            .map((item): ReactElement => (
              <Button
                type="button"
                key={item.id}
                aria-current={item.id === tab ? 'page' : undefined}
                onClick={(): void => {
                  select(item.id);
                }}
              >
                {item.title}
              </Button>
            ))}
        </div>
      ))}
    </nav>
  );
}

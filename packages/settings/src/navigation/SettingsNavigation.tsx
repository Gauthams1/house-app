import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { settingsNavigation } from '../registry/settings-groups';
import { settingsSections } from '../registry/settings-data';
interface Props {
  tab: string;
  select: (id: string) => void;
}
export function SettingsNavigation({ tab, select }: Props): ReactElement {
  return (
    <nav className="settings-nav" aria-label="Settings sections">
      {settingsNavigation.map((group): ReactElement => (
        <div key={group.title}>
          <p className="eyebrow">{group.title}</p>
          {settingsSections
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

import { useId } from 'react';
import { Button, Icon, NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
import { visibleSettingsGroups } from '../registry/settings-groups';
import type { SettingsGroup } from '../registry/settings-groups';
interface Props {
  tab: string;
  select: (id: string) => void;
  developerMode: boolean;
}
/** The pages of Settings: a list at the left, or one select when the window is narrow. */
export function SettingsNavigation({ tab, select, developerMode }: Props): ReactElement {
  const groups = visibleSettingsGroups(developerMode);
  return (
    <nav className="settings-nav" aria-label="Settings pages">
      <div className="settings-nav-list">
        {groups.map((group) => (
          <NavigationGroup key={group.title} group={group} tab={tab} select={select} />
        ))}
      </div>
      <NativeSelect
        aria-label="Settings page"
        value={tab}
        onChange={(event): void => {
          select(event.target.value);
        }}
      >
        {groups.map((group) => (
          <optgroup key={group.title} label={group.title}>
            {group.sections.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </optgroup>
        ))}
      </NativeSelect>
    </nav>
  );
}
function NavigationGroup({
  group,
  tab,
  select,
}: Omit<Props, 'developerMode'> & { group: SettingsGroup }): ReactElement {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id}>{group.title}</p>
      {group.sections.map((section) => (
        <Button
          type="button"
          variant="ghost"
          key={section.id}
          aria-current={section.id === tab ? 'page' : undefined}
          onClick={(): void => {
            select(section.id);
          }}
        >
          <Icon name={section.icon} />
          {section.title}
        </Button>
      ))}
    </div>
  );
}

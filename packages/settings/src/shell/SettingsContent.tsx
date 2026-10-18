import type { ReactElement } from 'react';
import type { SettingsSection } from '../registry/settings-data';
import { settingsGroups, settingsNavigation } from '../registry/settings-groups';
import { SettingsGroup } from './SettingsGroup';
export function SettingsContent({ section }: { section: SettingsSection }): ReactElement {
  const category = settingsNavigation.find((group): boolean =>
    group.ids.includes(section.id),
  );
  return (
    <main id="main-content" className="settings-content" aria-label={section.title}>
      <div className="page-heading">
        <small className="eyebrow">Settings / {category?.title}</small>
        <h1>{section.title}</h1>
        <p className="settings-description">{section.description}</p>
      </div>
      {(settingsGroups[section.id] ?? []).map((group): ReactElement => (
        <SettingsGroup key={group.title} group={group} section={section.id} />
      ))}
    </main>
  );
}

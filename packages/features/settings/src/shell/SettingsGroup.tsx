import type { ReactElement } from 'react';
import type { SettingsGroup as Group } from '../registry/settings-groups';
import { PreferencesForm } from '../preferences/PreferencesForm';
import { useSettingsServices } from '../services/SettingsServices';
export function SettingsGroup({
  group,
  section,
}: {
  group: Group;
  section: string;
}): ReactElement {
  const services = useSettingsServices();
  return (
    <section className="settings-group" aria-label={group.title}>
      <h2>{group.title}</h2>
      <p className="group-hint">{group.hint}</p>
      {group.keys && <PreferencesForm section={section} keys={group.keys} />}
      {group.preview && services.preview(group.preview)}
      {group.action && services.action(group.action)}
    </section>
  );
}

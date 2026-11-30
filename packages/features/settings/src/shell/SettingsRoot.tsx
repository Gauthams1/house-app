import type { ReactElement, ComponentProps } from 'react';
import { SettingsLayout } from './SettingsPage';
import { SettingsServicesContext } from '../services/SettingsServices';
import type { SettingsServices } from '../services/SettingsServices';
export function SettingsPage({
  services,
  ...props
}: ComponentProps<typeof SettingsLayout> & { services: SettingsServices }): ReactElement {
  return (
    <SettingsServicesContext value={services}>
      <SettingsLayout {...props} />
    </SettingsServicesContext>
  );
}

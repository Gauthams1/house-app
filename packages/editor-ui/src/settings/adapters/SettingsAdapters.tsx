import type { SettingsServices } from '@house/settings';
import { SettingsActions } from './SettingsActions';
import { SettingsPreview } from './SettingsPreview';
import { storageError } from '../../recovery-storage';
export const settingsServices: SettingsServices = {
  action: (section) => <SettingsActions section={section} />,
  preview: (kind) => <SettingsPreview kind={kind} />,
  storageError,
};

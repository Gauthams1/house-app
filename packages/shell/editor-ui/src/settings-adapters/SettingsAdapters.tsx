import type { SettingsServices } from '@house/settings';
import { SettingsActions } from './SettingsActions';
import { SettingsPreview } from './SettingsPreview';
import { clearRecovery, storageError, checkpoints } from '../projects/recovery-storage';
import { downloadFile } from '../projects/project-transfer';
import {
  activeProjectId,
  libraryProjects,
  subscribeProjects,
} from '../projects/project-library';
export const settingsServices: SettingsServices = {
  action: (section) => <SettingsActions section={section} />,
  preview: (kind) => <SettingsPreview kind={kind} />,
  storageError,
  checkpoints,
  clearRecovery,
  download: downloadFile,
  projects: (): { id: string; name: string }[] =>
    libraryProjects().map((p) => ({ id: p.id, name: p.file.name })),
  subscribeProjects,
  projectId: activeProjectId,
};

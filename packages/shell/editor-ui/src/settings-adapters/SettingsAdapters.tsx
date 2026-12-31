import type { ReactElement } from 'react';
import type { SettingsControl, SettingsServices } from '@house/settings';
import { BarSlot } from '../bar/BarSlot';
import { ExportFile, ExportWalls } from '../drawings/ExportButtons';
import { NewProject } from '../projects/NewProject';
import { ProjectFiles } from '../projects/ProjectFiles';
import {
  activeProjectId,
  libraryProjects,
  subscribeProjects,
} from '../projects/project-library';
import { downloadFile } from '../projects/project-transfer';
import { checkpoints, clearRecovery, storageError } from '../projects/recovery-storage';
import { RestoreVersion } from '../projects/RestoreVersion';
import { SaveCopyButton } from '../projects/SaveCopyButton';
import { settingsDrawings } from './settings-drawings';
import { storedVersions } from './stored-versions';
declare global {
  interface ImportMetaEnv {
    /** Handed in by the build, from the package at the top. */
    readonly HOME_VERSION: string;
  }
}
const controls: Record<SettingsControl, () => ReactElement> = {
  'new-project': NewProject,
  'project-file': ProjectFiles,
  'earlier-version': RestoreVersion,
  'save-copy': SaveCopyButton,
  'export-file': ExportFile,
  'export-drawing': () => <ExportFile format="svg" />,
  'export-walls': ExportWalls,
};
export const settingsServices: SettingsServices = {
  version: import.meta.env.HOME_VERSION,
  draw: settingsDrawings,
  control: (name) => {
    const Control = controls[name];
    return <Control />;
  },
  bar: (content) => <BarSlot>{content}</BarSlot>,
  storageError,
  checkpoints,
  storedVersions,
  clearRecovery,
  download: downloadFile,
  projects: () =>
    libraryProjects()
      .filter((project) => !project.deletedAt)
      .map(({ id, file, updatedAt }) => ({ id, name: file.name, savedAt: updatedAt })),
  subscribeProjects,
  projectId: activeProjectId,
};

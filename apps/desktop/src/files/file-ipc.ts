import { hasOpenedFile, clearOpenedFiles } from './pending-files';
import {
  bindProjectFile,
  chooseProjectFile,
  newerProjectText,
  projectFileLocation,
  saveBoundProject,
} from './file-service';
export function installProjectFileIpc(
  register: (channel: string, handler: (value: unknown) => unknown) => void,
): void {
  register('house:file-pending', hasOpenedFile);
  register('house:file-clear-pending', clearOpenedFiles);
  register('house:file-choose', chooseProjectFile);
  register('house:file-bind', bindProjectFile);
  register('house:file-info', projectFileLocation);
  register('house:file-newer', newerProjectText);
  register('house:file-save', saveBoundProject);
}

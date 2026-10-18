import { houseFilePath } from './files/file-path';
import { dialog } from 'electron';
import { basename } from 'node:path';
import { parseProject } from '@house/project-model';
import { readProjectFile, saveProjectFile } from './project-storage';
const filters = [{ name: 'House project', extensions: ['house', 'json'] }];
export async function openProjectDialog(): Promise<string | null> {
  const result = await dialog.showOpenDialog({
    title: 'Open House project',
    filters,
    properties: ['openFile'],
  });
  const path = result.filePaths[0];
  return result.canceled || !path ? null : readProjectFile(path);
}
export async function saveProjectDialog(value: unknown): Promise<string | null> {
  if (typeof value !== 'string') throw new Error('Invalid project content');
  const project = parseProject(value);
  const result = await dialog.showSaveDialog({
    title: 'Save House project',
    filters: [{ name: 'House project', extensions: ['house'] }],
    defaultPath: `${project.name.replace(/[^a-zA-Z0-9 _-]/g, '_')}.house`,
    properties: ['createDirectory', 'showOverwriteConfirmation'],
  });
  if (result.canceled || !result.filePath) return null;
  const path = houseFilePath(result.filePath);
  await saveProjectFile(path, value);
  return basename(path);
}

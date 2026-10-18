import { houseFilePath } from './file-path';
import { extname } from 'node:path';
import { takeOpenedFile } from './pending-files';
import { dialog, BrowserWindow } from 'electron';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { ProjectFileChoice, ProjectFileInfo } from '@house/desktop-bridge';
import { parseProject } from '@house/project-model';
import { readProjectFile, saveProjectFile } from '../project-storage';
import { boundFile, boundProject, rememberFile } from './file-bindings';
import { fileInfo, projectIdSchema } from './file-info';
import { queueFileTask } from './file-queue';
const filters = [{ name: 'House project', extensions: ['house', 'json'] }];
const tickets = new Map<string, ProjectFileInfo>();
const saveSchema = z
  .object({
    projectId: projectIdSchema,
    text: z.string().max(10_000_000),
    mode: z.enum(['save', 'saveAs', 'export']),
  })
  .strict();
const bindSchema = z.object({ projectId: projectIdSchema, ticket: z.uuid() }).strict();
export function chooseProjectFile(): Promise<ProjectFileChoice | null> {
  return queueFileTask(chooseFile);
}
async function chooseFile(): Promise<ProjectFileChoice | null> {
  const opened = takeOpenedFile();
  if (opened) return selectedFile(opened);
  const result = await dialog.showOpenDialog({
    title: 'Open House project',
    filters,
    properties: ['openFile'],
  });
  const path = result.filePaths[0];
  if (result.canceled || !path) return null;
  return selectedFile(path);
}
async function selectedFile(path: string): Promise<ProjectFileChoice> {
  const text = await readProjectFile(path),
    info = fileInfo(path, text),
    ticket = randomUUID();
  if (tickets.size >= 50) tickets.delete(tickets.keys().next().value ?? '');
  tickets.set(ticket, info);
  const projectId = boundProject(path);
  return { ...info, text, ticket, ...(projectId ? { projectId } : {}) };
}
export function bindProjectFile(value: unknown): Promise<ProjectFileInfo> {
  const request = bindSchema.parse(value);
  return queueFileTask(async (): Promise<ProjectFileInfo> => {
    const info = tickets.get(request.ticket);
    if (!info) throw new Error('File selection expired. Open the file again.');
    await rememberFile(request.projectId, info);
    tickets.delete(request.ticket);
    return info;
  });
}
export function projectFileLocation(value: unknown): ProjectFileInfo | null {
  return boundFile(projectIdSchema.parse(value));
}
export function saveBoundProject(value: unknown): Promise<ProjectFileInfo | null> {
  const request = saveSchema.parse(value);
  parseProject(request.text);
  return queueFileTask(() => performSave(request));
}
async function performSave(
  request: z.infer<typeof saveSchema>,
): Promise<ProjectFileInfo | null> {
  const previous = boundFile(request.projectId);
  const path =
    request.mode === 'save' &&
    previous &&
    extname(previous.path).toLowerCase() === '.house'
      ? previous.path
      : await chooseSavePath(request);
  if (!path) return null;
  await saveProjectFile(path, request.text);
  const info = fileInfo(path, request.text);
  if (request.mode !== 'export') await retainLocation(request.projectId, info);
  return info;
}
async function retainLocation(id: string, info: ProjectFileInfo): Promise<void> {
  try {
    await rememberFile(id, info);
  } catch {
    throw new Error(
      `Saved ${info.path}, but could not remember its location. Use Save As to retry.`,
    );
  }
}
async function chooseSavePath(
  request: z.infer<typeof saveSchema>,
): Promise<string | null> {
  const name = parseProject(request.text).name.replace(/[^a-zA-Z0-9 _-]/g, '_');
  const result = await dialog.showSaveDialog({
    title:
      request.mode === 'export' ? 'Export House project copy' : 'Save House project as',
    filters: [{ name: 'House project', extensions: ['house'] }],
    defaultPath:
      boundFile(request.projectId)?.path.replace(/\.(json|house)$/i, '.house') ??
      `${name}.house`,
    properties: ['createDirectory', 'showOverwriteConfirmation'],
  });
  BrowserWindow.getFocusedWindow()?.focus();
  return result.canceled || !result.filePath ? null : houseFilePath(result.filePath);
}

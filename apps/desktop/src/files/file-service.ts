import { houseFilePath } from './file-path';
import { stat } from 'node:fs/promises';
import { extname } from 'node:path';
import { takeOpenedFile } from './pending-files';
import { dialog, BrowserWindow } from 'electron';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { CHANGED_OUTSIDE } from '@house/desktop-bridge';
import type { ProjectFileChoice, ProjectFileInfo } from '@house/desktop-bridge';
import { parseProject } from '@house/project-model';
import { readProjectFile, saveProjectFile } from '../project-storage';
import { boundFile, boundProject, rememberFile } from './file-bindings';
import { fileInfo, projectIdSchema } from './file-info';
import { queueFileTask } from './file-queue';
const filters = [{ name: 'Home project', extensions: ['house', 'json'] }];
const tickets = new Map<string, ProjectFileInfo>();
const saveSchema = z
  .object({
    projectId: projectIdSchema,
    text: z.string().max(10_000_000),
    mode: z.enum(['save', 'saveAs', 'export', 'autosave']),
    replace: z.boolean().optional(),
  })
  .strict();
const bindSchema = z.object({ projectId: projectIdSchema, ticket: z.uuid() }).strict();
const ageSchema = z.object({ projectId: projectIdSchema, keptAt: z.number() }).strict();
/** Autosave writes a file at least this long after the change that it holds, in milliseconds. */
const REST = 900;
export function chooseProjectFile(): Promise<ProjectFileChoice | null> {
  return queueFileTask(chooseFile);
}
async function chooseFile(): Promise<ProjectFileChoice | null> {
  const opened = takeOpenedFile();
  if (opened) return selectedFile(opened);
  const result = await dialog.showOpenDialog({
    title: 'Open Home project',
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
/** What Home wrote to the project's file when it could not keep the project itself. */
export function newerProjectText(value: unknown): Promise<string | null> {
  const { projectId, keptAt } = ageSchema.parse(value);
  return queueFileTask(async (): Promise<string | null> => {
    const file = houseFileOf(projectId);
    if (!file || (await stat(file.path)).mtimeMs - keptAt < REST) return null;
    const text = await readProjectFile(file.path);
    return fileInfo(file.path, text).digest === file.digest ? text : null;
  });
}
export function saveBoundProject(value: unknown): Promise<ProjectFileInfo | null> {
  const request = saveSchema.parse(value);
  parseProject(request.text);
  return queueFileTask(() => performSave(request));
}
async function performSave(
  request: z.infer<typeof saveSchema>,
): Promise<ProjectFileInfo | null> {
  const path = await destinationOf(request);
  if (!path) return null;
  await saveProjectFile(path, request.text);
  const info = fileInfo(path, request.text);
  const isOwn = boundFile(request.projectId)?.path === path;
  if (request.mode !== 'export' || isOwn) await retainLocation(request.projectId, info);
  return info;
}
async function destinationOf(
  request: z.infer<typeof saveSchema>,
): Promise<string | null> {
  if (request.mode === 'autosave') return untouchedFile(request.projectId);
  const file = request.mode === 'save' ? houseFileOf(request.projectId) : undefined;
  if (!file) return chooseSavePath(request);
  if (!request.replace && (await isChangedOutside(file))) throw changedOutside(file);
  return file.path;
}
const changedOutside = ({ name }: ProjectFileInfo): Error =>
  new Error(`${name} ${CHANGED_OUTSIDE}`);
/** Also when Home cannot read it any more. A file that is gone has nothing to lose. */
async function isChangedOutside(file: ProjectFileInfo): Promise<boolean> {
  try {
    return fileInfo(file.path, await readProjectFile(file.path)).digest !== file.digest;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== 'ENOENT';
  }
}
/** The project's file, when it is one that Save writes to without asking. */
function houseFileOf(projectId: string): ProjectFileInfo | undefined {
  const file = boundFile(projectId);
  return file && extname(file.path).toLowerCase() === '.house' ? file : undefined;
}
async function untouchedFile(projectId: string): Promise<string> {
  const file = houseFileOf(projectId);
  if (!file) throw new Error('Save this project to a file first.');
  const { digest } = fileInfo(file.path, await readProjectFile(file.path));
  if (digest !== file.digest) throw changedOutside(file);
  return file.path;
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
      request.mode === 'export' ? 'Save a copy of the project' : 'Save Home project as',
    filters: [{ name: 'Home project', extensions: ['house'] }],
    defaultPath:
      boundFile(request.projectId)?.path.replace(/\.(json|house)$/i, '.house') ??
      `${name}.house`,
    properties: ['createDirectory', 'showOverwriteConfirmation'],
  });
  BrowserWindow.getFocusedWindow()?.focus();
  return result.canceled || !result.filePath ? null : houseFilePath(result.filePath);
}

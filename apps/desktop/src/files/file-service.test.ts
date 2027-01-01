import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { readProjectFile } from '../project-storage';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initializeProjectFiles, boundFile } from './file-bindings';
import {
  bindProjectFile,
  chooseProjectFile,
  newerProjectText,
  saveBoundProject,
} from './file-service';
const dialogs = vi.hoisted(() => ({ save: vi.fn(), open: vi.fn() }));
const windows = vi.hoisted((): object[] => [{ title: 'Home' }]);
vi.mock('electron', () => ({
  dialog: { showSaveDialog: dialogs.save, showOpenDialog: dialogs.open },
  BrowserWindow: { getAllWindows: (): object[] => windows },
}));
const first = JSON.stringify({ version: 1, name: 'House', elements: [] });
const second = JSON.stringify({ version: 1, name: 'Revised house', elements: [] });
let directory = '';
beforeEach(async (): Promise<void> => {
  vi.clearAllMocks();
  directory = await mkdtemp(join(tmpdir(), 'house-file-actions-'));
  await initializeProjectFiles(join(directory, 'locations.json'));
});
afterEach(async (): Promise<void> => {
  await rm(directory, { recursive: true });
});
it('Save As remembers folder and subsequent Save writes there without another picker', async (): Promise<void> => {
  const path = join(directory, 'Chosen house.house');
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  const info = await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  await saveBoundProject({ projectId: 'p1', text: second, mode: 'save' });
  expect(dialogs.save).toHaveBeenCalledTimes(1);
  expect(JSON.parse(await readProjectFile(path))).toEqual(JSON.parse(second));
  expect(boundFile('p1')?.path).toBe(info?.path);
  await initializeProjectFiles(join(directory, 'locations.json'));
  expect(boundFile('p1')?.path).toBe(path);
});
it('export writes a copy without rebinding and canceled Save As retains current location', async (): Promise<void> => {
  dialogs.save
    .mockResolvedValueOnce({
      canceled: false,
      filePath: join(directory, 'Original.house'),
    })
    .mockResolvedValueOnce({ canceled: false, filePath: join(directory, 'Copy.house') })
    .mockResolvedValueOnce({ canceled: true });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  await saveBoundProject({ projectId: 'p1', text: second, mode: 'export' });
  expect(
    await saveBoundProject({ projectId: 'p1', text: second, mode: 'saveAs' }),
  ).toBeNull();
  expect(boundFile('p1')?.name).toBe('Original.house');
  expect(JSON.parse(await readProjectFile(join(directory, 'Copy.house')))).toEqual(
    JSON.parse(second),
  );
});
it('open validates before issuing a one-use binding ticket and recognizes reopened files', async (): Promise<void> => {
  const path = join(directory, 'Existing.json');
  await writeFile(path, first);
  dialogs.open.mockResolvedValue({ canceled: false, filePaths: [path] });
  const chosen = await chooseProjectFile();
  expect(chosen?.text).toBe(first);
  await bindProjectFile({ projectId: 'p1', ticket: chosen?.ticket });
  expect((await chooseProjectFile())?.projectId).toBe('p1');
  await expect(
    bindProjectFile({ projectId: 'p2', ticket: chosen?.ticket }),
  ).rejects.toThrow('expired');
});
it('cancellation, corrupt imports and attempted arbitrary paths cannot modify bound files', async (): Promise<void> => {
  dialogs.open.mockResolvedValueOnce({ canceled: true, filePaths: [] });
  expect(await chooseProjectFile()).toBeNull();
  const path = join(directory, 'Corrupt.house');
  await writeFile(path, '{broken');
  dialogs.open.mockResolvedValue({ canceled: false, filePaths: [path] });
  await expect(chooseProjectFile()).rejects.toThrow();
  expect(boundFile('p1')).toBeNull();
  expect(() =>
    saveBoundProject({ projectId: 'p1', text: first, mode: 'save', path }),
  ).toThrow();
  expect(dialogs.save).not.toHaveBeenCalled();
});

it('saving a legacy JSON source chooses a .house destination and preserves the original', async () => {
  const original = join(directory, 'Legacy.json');
  await writeFile(original, first);
  dialogs.open.mockResolvedValue({ canceled: false, filePaths: [original] });
  const chosen = await chooseProjectFile();
  await bindProjectFile({ projectId: 'legacy', ticket: chosen?.ticket });
  dialogs.save.mockResolvedValue({
    canceled: false,
    filePath: join(directory, 'Modern'),
  });
  const saved = await saveBoundProject({
    projectId: 'legacy',
    text: second,
    mode: 'save',
  });
  expect(saved?.name).toBe('Modern.house');
  expect(await readProjectFile(original)).toBe(first);
  expect(await readProjectFile(saved?.path ?? '')).toBe(second);
});
it('autosave needs a file, writes to it without asking and never over other work', async () => {
  const path = join(directory, 'House.house');
  const save = (text: string, mode: string): ReturnType<typeof saveBoundProject> =>
    saveBoundProject({ projectId: 'p1', text, mode });
  await expect(save(first, 'autosave')).rejects.toThrow('to a file first');
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  await save(first, 'saveAs');
  await save(second, 'autosave');
  await writeFile(path, first);
  await expect(save(second, 'autosave')).rejects.toThrow(
    'House.house was changed outside',
  );
  expect(await readProjectFile(path)).toBe(first);
  expect(dialogs.save).toHaveBeenCalledTimes(1);
});
it('autosave does not bring back a file that was moved away', async () => {
  const path = join(directory, 'House.house');
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  await rm(path);
  await expect(
    saveBoundProject({ projectId: 'p1', text: second, mode: 'autosave' }),
  ).rejects.toThrow('ENOENT');
  await expect(readProjectFile(path)).rejects.toThrow('ENOENT');
});
it('gives a file back that is newer than the copy in Home, as Home left it', async () => {
  const path = join(directory, 'House.house');
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  const newer = (keptAt: number): Promise<string | null> =>
    newerProjectText({ projectId: 'p1', keptAt });
  expect(await newer(Date.now() - 2000)).toBe(first);
  expect(await newer(Date.now())).toBeNull();
  await writeFile(path, second);
  expect(await newer(Date.now() - 2000)).toBeNull();
  expect(await newerProjectText({ projectId: 'p2', keptAt: 0 })).toBeNull();
});
it('gives a file to the last project that was saved to it', async () => {
  const path = join(directory, 'House.house');
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  dialogs.open.mockResolvedValue({ canceled: false, filePaths: [path] });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  await saveBoundProject({ projectId: 'p2', text: second, mode: 'saveAs' });
  expect(await chooseProjectFile()).toMatchObject({ projectId: 'p2', text: second });
  expect(boundFile('p1')).toBeNull();
});
it('saves over a file that was changed outside only once someone knows', async () => {
  const path = join(directory, 'House.house');
  const save = (more = {}): ReturnType<typeof saveBoundProject> =>
    saveBoundProject({ projectId: 'p1', text: first, mode: 'save', ...more });
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  await save();
  await writeFile(path, second);
  await expect(save()).rejects.toThrow('House.house was changed outside Home.');
  expect(await readProjectFile(path)).toBe(second);
  await save({ replace: true });
  expect(await readProjectFile(path)).toBe(first);
});
it('writes a file again that was moved away, when someone saves', async () => {
  const path = join(directory, 'House.house');
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  await rm(path);
  await saveBoundProject({ projectId: 'p1', text: second, mode: 'save' });
  expect(await readProjectFile(path)).toBe(second);
});
it('still knows its file after a copy was saved over it', async () => {
  const path = join(directory, 'House.house');
  dialogs.save.mockResolvedValue({ canceled: false, filePath: path });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  await saveBoundProject({ projectId: 'p1', text: second, mode: 'export' });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'autosave' });
  expect(await readProjectFile(path)).toBe(first);
});
it('goes on writing files while a panel waits for a person', async () => {
  const path = join(directory, 'House.house');
  dialogs.save.mockResolvedValueOnce({ canceled: false, filePath: path });
  await saveBoundProject({ projectId: 'p1', text: first, mode: 'saveAs' });
  const nobody = new Promise(() => undefined);
  dialogs.save.mockReturnValue(nobody);
  dialogs.open.mockReturnValue(nobody);
  void saveBoundProject({ projectId: 'p1', text: first, mode: 'export' });
  void chooseProjectFile();
  await saveBoundProject({ projectId: 'p1', text: second, mode: 'autosave' });
  expect(JSON.parse(await readProjectFile(path))).toEqual(JSON.parse(second));
});
it('hangs its panels on the window, where they say what they are for', async () => {
  dialogs.save.mockResolvedValue({ canceled: true });
  dialogs.open.mockResolvedValue({ canceled: true, filePaths: [] });
  const named = first.replace('House', 'Hús 1/2');
  await saveBoundProject({ projectId: 'p1', text: named, mode: 'export' });
  await chooseProjectFile();
  const copy = { message: 'Save a copy of the project', defaultPath: 'Hús 1 2.house' };
  expect(dialogs.save).toHaveBeenCalledWith(windows[0], expect.objectContaining(copy));
  const open = { message: 'Open Home project' };
  expect(dialogs.open).toHaveBeenCalledWith(windows[0], expect.objectContaining(open));
});

import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { chmod, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { readProjectFile, saveProjectFile } from './project-storage';
const mocks = vi.hoisted(() => ({ rename: vi.fn() }));
vi.mock('node:fs/promises', async (original): Promise<object> => {
  const actual = await original<typeof import('node:fs/promises')>();
  mocks.rename.mockImplementation(actual.rename);
  return { ...actual, rename: mocks.rename };
});
let directory = '';
const project = JSON.stringify({ version: 1, name: 'Fixture house', elements: [] });
beforeEach(async (): Promise<void> => {
  directory = await mkdtemp(join(tmpdir(), 'house-storage-'));
});
afterEach(async (): Promise<void> => {
  await rm(directory, { recursive: true, force: true });
  mocks.rename.mockClear();
});
it('round trips a versioned project through an atomic save', async (): Promise<void> => {
  const path = join(directory, 'house.json');
  await saveProjectFile(path, project);
  expect(JSON.parse(await readProjectFile(path))).toEqual(JSON.parse(project));
  expect(await readdir(directory)).toEqual(['house.json']);
});
it('rejects invalid content before replacing an existing file', async (): Promise<void> => {
  const path = join(directory, 'house.json');
  await writeFile(path, project);
  await expect(saveProjectFile(path, '{broken')).rejects.toThrow();
  expect(await readFile(path, 'utf8')).toBe(project);
});
it('keeps the original file and cleans temporary data if replacement fails', async (): Promise<void> => {
  const path = join(directory, 'house.json');
  await writeFile(path, project);
  mocks.rename.mockRejectedValueOnce(new Error('Interrupted rename'));
  await expect(saveProjectFile(path, project)).rejects.toThrow('Interrupted rename');
  expect(await readFile(path, 'utf8')).toBe(project);
  expect(await readdir(directory)).toEqual(['house.json']);
});
it('leaves a file alone that is marked as read only', async (): Promise<void> => {
  const path = join(directory, 'house.json');
  await writeFile(path, project, { mode: 0o444 });
  await expect(saveProjectFile(path, project)).rejects.toThrow('EACCES');
  expect(await readFile(path, 'utf8')).toBe(project);
  expect(await readdir(directory)).toEqual(['house.json']);
});
it('keeps who may open a file, and makes a new one for its owner only', async (): Promise<void> => {
  const path = join(directory, 'house.json');
  const mode = async (): Promise<number> => (await stat(path)).mode & 0o777;
  await saveProjectFile(path, project);
  expect(await mode()).toBe(0o600);
  await chmod(path, 0o664);
  await saveProjectFile(path, project);
  expect(await mode()).toBe(0o664);
});
it('rejects corrupt files and unsupported versions', async (): Promise<void> => {
  const path = join(directory, 'house.json');
  await writeFile(path, '{broken');
  await expect(readProjectFile(path)).rejects.toThrow();
  await writeFile(path, project.replace('"version":1', '"version":2'));
  await expect(readProjectFile(path)).rejects.toThrow();
});
it('bounds file reads by bytes', async (): Promise<void> => {
  const path = join(directory, 'large.json');
  await writeFile(path, Buffer.alloc(10_000_001, 32));
  await expect(readProjectFile(path)).rejects.toThrow('Project too large');
});

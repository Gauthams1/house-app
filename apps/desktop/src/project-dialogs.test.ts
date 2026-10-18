import { beforeEach, expect, it, vi } from 'vitest';
import { openProjectDialog, saveProjectDialog } from './project-dialogs';
const mocks = vi.hoisted(() => ({
  showOpenDialog: vi.fn(),
  showSaveDialog: vi.fn(),
  readProjectFile: vi.fn(),
  saveProjectFile: vi.fn(),
}));
vi.mock('electron', (): object => ({ dialog: mocks }));
vi.mock('./project-storage', (): object => mocks);
const content = JSON.stringify({ version: 1, name: 'House / courtyard', elements: [] });
beforeEach((): void => {
  vi.resetAllMocks();
});
it('only opens the path returned by the native chooser', async (): Promise<void> => {
  mocks.showOpenDialog.mockResolvedValue({
    canceled: false,
    filePaths: ['/chosen/project.json'],
  });
  mocks.readProjectFile.mockResolvedValue(content);
  expect(await openProjectDialog()).toBe(content);
  expect(mocks.readProjectFile).toHaveBeenCalledWith('/chosen/project.json');
});
it('does not read a canceled native selection', async (): Promise<void> => {
  mocks.showOpenDialog.mockResolvedValue({ canceled: true, filePaths: [] });
  expect(await openProjectDialog()).toBeNull();
  expect(mocks.readProjectFile).not.toHaveBeenCalled();
});
it('validates save data before asking for a destination', async (): Promise<void> => {
  await expect(saveProjectDialog('{}')).rejects.toThrow();
  expect(mocks.showSaveDialog).not.toHaveBeenCalled();
});
it('saves only to the chosen destination and returns its name', async (): Promise<void> => {
  mocks.showSaveDialog.mockResolvedValue({
    canceled: false,
    filePath: '/chosen/house.house',
  });
  expect(await saveProjectDialog(content)).toBe('house.house');
  expect(mocks.showSaveDialog).toHaveBeenCalledWith(
    expect.objectContaining({ defaultPath: 'House _ courtyard.house' }),
  );
  expect(mocks.saveProjectFile).toHaveBeenCalledWith('/chosen/house.house', content);
});
it('does not write when saving is canceled', async (): Promise<void> => {
  mocks.showSaveDialog.mockResolvedValue({ canceled: true });
  expect(await saveProjectDialog(content)).toBeNull();
  expect(mocks.saveProjectFile).not.toHaveBeenCalled();
});

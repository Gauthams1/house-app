import { beforeEach, expect, it, vi } from 'vitest';
import { configureAppProfile } from './app-profile';
const mocks = vi.hoisted(() => ({
  isPackaged: false,
  commandLine: { getSwitchValue: vi.fn() },
  getPath: vi.fn(),
  setPath: vi.fn(),
  setName: vi.fn(),
  mkdirSync: vi.fn(),
}));
vi.mock('electron', () => ({ app: mocks }));
vi.mock('node:fs', () => ({ mkdirSync: mocks.mkdirSync }));
beforeEach(() => {
  vi.resetAllMocks();
  mocks.isPackaged = false;
  mocks.commandLine.getSwitchValue.mockReturnValue('');
  mocks.getPath.mockImplementation((key: string) =>
    key === 'appData' ? '/profiles' : '/profiles/house-app',
  );
});
it('uses the legacy installed profile while displaying Home', () => {
  mocks.isPackaged = true;
  configureAppProfile();
  expect(mocks.setPath).toHaveBeenCalledWith('userData', '/profiles/House');
  expect(mocks.setName).toHaveBeenCalledWith('Home');
});
it('preserves a development or isolated acceptance profile', () => {
  mocks.getPath.mockReturnValue('/profiles/isolated');
  configureAppProfile();
  expect(mocks.setPath).toHaveBeenCalledWith('userData', '/profiles/isolated');
});
it('honors an explicit absolute profile override', () => {
  mocks.isPackaged = true;
  mocks.commandLine.getSwitchValue.mockReturnValue('/chosen/profile');
  configureAppProfile();
  expect(mocks.setPath).toHaveBeenCalledWith('userData', '/chosen/profile');
});
it('rejects a relative override before changing the profile', () => {
  mocks.commandLine.getSwitchValue.mockReturnValue('relative/profile');
  expect(configureAppProfile).toThrow('absolute');
  expect(mocks.setPath).not.toHaveBeenCalled();
});

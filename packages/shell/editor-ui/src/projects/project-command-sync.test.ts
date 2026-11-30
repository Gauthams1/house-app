import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRendererStore } from '../rendererStore';
import { currentProject, loadProject } from './project-transfer';
import { startingProject } from './starting-project';
import { activeProjectId } from './project-library';
import { MemoryStorage } from './storage-fixture';
const syncWorkspace = vi
  .fn<(text: string) => Promise<void>>()
  .mockResolvedValue(undefined);
const acknowledgeCommand = vi
  .fn<(text: string) => Promise<void>>()
  .mockResolvedValue(undefined);
let deliver: ((text: string) => void) | undefined;
beforeEach((): void => {
  vi.clearAllMocks();
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {
    houseDesktop: {
      syncWorkspace,
      acknowledgeCommand,
      syncProject: (): Promise<void> => Promise.resolve(),
      onBuildingCommand: (listener: (text: string) => void): void => {
        deliver = listener;
      },
    },
  });
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('synchronizes any newly opened project to native MCP', (): void => {
  const store = createRendererStore();
  const file = startingProject('Second house', 'blank', store.getState().preferences);
  loadProject(store, JSON.stringify(file));
  const latest = syncWorkspace.mock.calls.at(-1)?.[0];
  if (!latest) throw new Error('Missing native synchronization');
  expect(JSON.parse(latest)).toMatchObject({
    projectId: activeProjectId(),
    file,
    revision: store.getState().workspace.revision,
  });
});
it('rejects an earlier project command after the user switches projects', (): void => {
  const store = createRendererStore();
  const revision = store.getState().workspace.revision;
  loadProject(
    store,
    JSON.stringify(startingProject('Next house', 'blank', store.getState().preferences)),
  );
  const before = currentProject(store);
  deliver?.(
    JSON.stringify({
      id: 'old-project-request',
      revision,
      command: { type: 'room', levelId: 'G' },
    }),
  );
  expect(currentProject(store)).toEqual(before);
  const receipt = acknowledgeCommand.mock.calls.at(-1)?.[0];
  if (!receipt) throw new Error('Missing command receipt');
  expect(JSON.parse(receipt)).toMatchObject({ id: 'old-project-request' });
  expect((JSON.parse(receipt) as { error: string }).error).not.toBe('');
});

it('rejects a different project identity even when its revision matches', (): void => {
  const store = createRendererStore();
  const before = currentProject(store);
  deliver?.(
    JSON.stringify({
      id: 'wrong-project',
      projectId: 'another-house',
      revision: store.getState().workspace.revision,
      command: { type: 'new', upper: 1, basements: 0 },
    }),
  );
  expect(currentProject(store)).toEqual(before);
  const receipt = acknowledgeCommand.mock.calls.at(-1)?.[0];
  if (!receipt) throw new Error('Missing command receipt');
  expect(JSON.parse(receipt)).toMatchObject({
    error: 'Active project changed. Read the project again.',
  });
});

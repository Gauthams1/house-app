import type { SettingsServices } from './SettingsServices';
const drawing = (name: string) => (): string => `drawing:${name}`;
const nothing = (): void => undefined;
/** Services that name what the app would draw in each place. For tests. */
export function servicesFixture(): SettingsServices {
  return {
    version: '4.5.6',
    draw: {
      mark: drawing('mark'),
      plan: drawing('plan'),
      canvas: drawing('canvas'),
      sheet: drawing('sheet'),
      titleBlock: drawing('title-block'),
      sheetSize: drawing('size'),
      sheetNote: drawing('note'),
      firstRoom: drawing('room'),
      item: drawing('item'),
    },
    control: (name: string) => `control:${name}`,
    bar: () => null,
    storageError: () => '',
    checkpoints: () => [],
    storedVersions: () => ({ versions: 0, projects: 0 }),
    clearRecovery: nothing,
    download: () => Promise.resolve(''),
    projects: () => [],
    subscribeProjects: () => nothing,
    projectId: () => 'fixture',
  };
}

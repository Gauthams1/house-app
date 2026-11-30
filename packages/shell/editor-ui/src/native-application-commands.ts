import { appDeliverySchema } from '@house/project-model';
import type { EditorStore } from '@house/editor-state';
import { subscribeAppSession } from '@house/editor-react';
import { subscribeProjects } from './projects/project-library';
import { applicationSnapshot } from './application-snapshot';
import { applyApplicationCommand } from './application-actions';
export async function syncApplication(store: EditorStore): Promise<void> {
  if (typeof window.houseDesktop?.syncApplication !== 'function') return;
  await window.houseDesktop.syncApplication(JSON.stringify(applicationSnapshot(store)));
}
let dispose = (): void => undefined;
export function installApplicationCommands(store: EditorStore): void {
  dispose();
  if (typeof window.houseDesktop?.onApplicationCommand !== 'function') return;
  const sync = (): void => {
    void syncApplication(store).catch(() => undefined);
  };
  const cleanups = [
    store.subscribe(sync),
    subscribeProjects(sync),
    subscribeAppSession(sync),
    window.houseDesktop.onApplicationCommand((text): void => {
      void receive(store, text);
    }),
  ];
  dispose = (): void => {
    for (const cleanup of cleanups) cleanup();
  };
  sync();
}

async function receive(store: EditorStore, text: string): Promise<void> {
  const delivery = decode(text);
  if (!delivery.success) return;
  let error = '';
  try {
    if (delivery.data.revision !== applicationSnapshot(store).revision)
      throw new Error('Stale app revision; read app state again.');
    applyApplicationCommand(store, delivery.data.command);
    await syncApplication(store);
  } catch (reason) {
    error = reason instanceof Error ? reason.message : 'Application command failed';
  }
  await window.houseDesktop?.acknowledgeApplication(
    JSON.stringify({ id: delivery.data.id, error }),
  );
}

function decode(text: string): ReturnType<typeof appDeliverySchema.safeParse> {
  try {
    return appDeliverySchema.safeParse(JSON.parse(text));
  } catch {
    return appDeliverySchema.safeParse(undefined);
  }
}

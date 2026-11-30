import type { EditorStore } from '@house/editor-state';
import { buildingCommandIssued } from '@house/editor-state';
import { commandDeliverySchema } from '@house/project-model';
import { activeProjectId } from './projects/project-library';
type Delivery = ReturnType<typeof commandDeliverySchema.parse>;
export function installBuildingCommands(store: EditorStore): void {
  window.houseDesktop?.onBuildingCommand((text): void => {
    const delivery = decodeDelivery(text);
    if (!delivery) return;
    const error = applyDelivery(store, delivery);
    void window.houseDesktop?.acknowledgeCommand(
      JSON.stringify({
        id: delivery.id,
        revision: store.getState().workspace.revision,
        error,
      }),
    );
  });
}
function decodeDelivery(text: string): Delivery | undefined {
  try {
    return commandDeliverySchema.parse(JSON.parse(text));
  } catch {
    return undefined;
  }
}
function applyDelivery(store: EditorStore, delivery: Delivery): string {
  if (delivery.projectId !== undefined && delivery.projectId !== activeProjectId())
    return 'Active project changed. Read the project again.';
  store.dispatch(
    buildingCommandIssued({ revision: delivery.revision, command: delivery.command }),
  );
  return store.getState().workspace.commandError;
}

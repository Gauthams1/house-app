import { buildingCommandIssued, commandErrorCleared } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { BuildingCommand } from '@house/project-model';
import { useWorkspace, useEditorStore } from '../store/useWorkspace';
type CommandStore = Pick<EditorStore, 'dispatch' | 'getState'>;
/**
 * Issues one building command against the revision the editor last rendered and returns
 * the rejection reason, or an empty string when the edit was applied or changed nothing.
 * With `inline` the reason belongs to the field that asked, so the shared banner is
 * cleared instead of announcing the same message twice.
 */
export function issueBuildingCommand(
  store: CommandStore,
  revision: number,
  command: BuildingCommand,
  inline = false,
): string {
  store.dispatch(buildingCommandIssued({ revision, command }));
  const reason = store.getState().workspace.commandError;
  if (reason && inline) store.dispatch(commandErrorCleared());
  return reason;
}
export function useBuildingCommand(): (
  command: BuildingCommand,
  inline?: boolean,
) => string {
  const { revision } = useWorkspace();
  const store = useEditorStore();
  return (command, inline): string =>
    issueBuildingCommand(store, revision, command, inline);
}

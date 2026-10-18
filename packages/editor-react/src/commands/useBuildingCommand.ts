import { buildingCommandIssued } from '@house/editor-state';
import type { BuildingCommand } from '@house/project-model';
import { useWorkspace, useEditorDispatch } from '../store/useWorkspace';
export function useBuildingCommand(): (command: BuildingCommand) => void {
  const { revision } = useWorkspace();
  const dispatch = useEditorDispatch();
  return (command): void => {
    dispatch(buildingCommandIssued({ revision, command }));
  };
}

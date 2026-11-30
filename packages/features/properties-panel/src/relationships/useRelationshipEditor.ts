import { useState } from 'react';
import { useWorkspace, useEditorDispatch, usePreferences } from '@house/editor-react';
import { buildingCommandIssued } from '@house/editor-state';
import type { BuildingCommand } from '@house/project-model';
import { previewRelationship } from './preview';
import type { RelationshipPreview } from './preview';
interface RelationshipEditor {
  state: ReturnType<typeof useWorkspace>;
  preview: RelationshipPreview | undefined;
  readOnly: boolean;
  stage: (command: BuildingCommand) => void;
  apply: () => void;
  cancel: () => void;
}
export function useRelationshipEditor(): RelationshipEditor {
  const state = useWorkspace(),
    dispatch = useEditorDispatch();
  const [preview, setPreview] = useState<RelationshipPreview>();
  const readOnly = usePreferences().role === 'reviewer' || state.readOnly;
  function stage(command: BuildingCommand): void {
    setPreview(
      previewRelationship(
        {
          version: 1,
          name: 'Relationship preview',
          elements: state.elements,
          building: state.building,
        },
        command,
        state.revision,
      ),
    );
  }
  function apply(): void {
    if (!preview) return;
    dispatch(
      buildingCommandIssued({ revision: preview.revision, command: preview.command }),
    );
    setPreview(undefined);
  }
  function cancel(): void {
    setPreview(undefined);
  }
  return { state, preview, readOnly, stage, apply, cancel };
}

import { TopologyMigration } from './TopologyMigration';
import type { ReactElement } from 'react';
import { attachmentSupported } from '@house/project-model';
import type { ModelElement } from '@house/project-model';
import { AttachmentForm } from './AttachmentForm';
import { RelationshipSummary } from './RelationshipSummary';
import { RelationshipImpact } from './RelationshipImpact';
import { useRelationshipEditor } from './useRelationshipEditor';
export function RelationshipsPanel({ element }: { element: ModelElement }): ReactElement {
  const { state, preview, readOnly, stage, apply, cancel } = useRelationshipEditor();
  return (
    <section aria-label="Relationships" className="fields">
      <TopologyMigration
        element={element}
        elements={state.elements}
        readOnly={readOnly}
        stage={stage}
      />
      <RelationshipSummary element={element} elements={state.elements} />
      {attachmentSupported(element) && state.building ? (
        <AttachmentForm
          key={`${element.id}:${String(state.revision)}`}
          element={element}
          elements={state.elements}
          readOnly={readOnly}
          stage={stage}
          edited={cancel}
        />
      ) : (
        <p>This element uses its existing room, opening or level connection controls.</p>
      )}
      {preview && (
        <RelationshipImpact
          preview={preview}
          revision={state.revision}
          readOnly={readOnly}
          apply={apply}
          cancel={cancel}
        />
      )}
      {state.commandError && <p role="alert">{state.commandError}</p>}
    </section>
  );
}

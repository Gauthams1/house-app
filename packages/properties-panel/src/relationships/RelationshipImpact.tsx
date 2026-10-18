import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { RelationshipPreview } from './preview';
interface Props {
  preview: RelationshipPreview;
  revision: number;
  readOnly: boolean;
  apply: () => void;
  cancel: () => void;
}
export function RelationshipImpact({
  preview,
  revision,
  readOnly,
  apply,
  cancel,
}: Props): ReactElement {
  const stale = preview.revision !== revision;
  return (
    <div className="impact" aria-label="Relationship impact">
      <h3>Impact preview</h3>
      {preview.error ? (
        <p role="alert">{preview.error}</p>
      ) : (
        <p>
          {preview.changes.length} elements change: {preview.changes.join(', ') || 'none'}
          .
        </p>
      )}
      <small>Revision {preview.revision}. One Apply creates one undo entry.</small>
      {stale && <p role="alert">The project changed. Preview again before applying.</p>}
      <div>
        <Button type="button" onClick={cancel}>
          Cancel preview
        </Button>
        <Button
          type="button"
          disabled={readOnly || stale || !!preview.error || !preview.changes.length}
          onClick={apply}
        >
          Apply relationship
        </Button>
      </div>
    </div>
  );
}

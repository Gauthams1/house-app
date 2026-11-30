import { Disclosure } from '@house/ui';
import type { ReactElement } from 'react';
import { spatialWarnings } from '@house/project-model';
import { useWorkspace } from '@house/editor-react';
export function SpatialWarnings(): ReactElement | null {
  const warnings = spatialWarnings(
    useWorkspace().elements.filter((e): boolean => !e.levelId || e.levelId === 'G'),
  );
  if (!warnings.length) return null;
  return (
    <Disclosure
      className="spatial-warnings"
      summary={<> {warnings.length} access / layout warnings </>}
    >
      <ul>
        {warnings.map((warning, index): ReactElement => (
          <li key={`${String(index)}:${warning}`}>{warning}</li>
        ))}
      </ul>
      <small>
        Warnings are design feedback. Overlap does not prevent deliberate editing.
      </small>
    </Disclosure>
  );
}

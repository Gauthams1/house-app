import type { ReactElement } from 'react';
import { attachmentDependents, elementRelationships } from '@house/project-model';
import type { ModelElement } from '@house/project-model';
interface Props {
  element: ModelElement;
  elements: ModelElement[];
}
export function RelationshipSummary({ element, elements }: Props): ReactElement {
  const links = elementRelationships(elements).filter(
    (r) => r.source === element.id || r.target === element.id,
  );
  const dependents = attachmentDependents(elements, element.id);
  return (
    <>
      <h3>Current relationships</h3>
      <ul>
        {links.map((r) => (
          <li key={`${r.source}:${r.kind}:${r.target}`}>
            {r.source !== element.id ? `${r.source} → ` : ''}
            {r.kind}: {r.target}
            {r.detail ? ` · ${r.detail}` : ''}
          </li>
        ))}
      </ul>
      {!links.length && <p>No explicit relationships.</p>}
      <h3>Attached dependents ({dependents.length})</h3>
      {dependents.length ? (
        <ul>
          {dependents.map((e) => (
            <li key={e.id}>
              {e.name} · {e.id}
            </li>
          ))}
        </ul>
      ) : (
        <p>No attached dependents.</p>
      )}
      <small>
        Membership, opening hosting and circulation stay separate from attachment. Detach
        or rehost dependents before deleting their host.
      </small>
    </>
  );
}

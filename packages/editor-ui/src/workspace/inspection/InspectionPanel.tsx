import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { useWorkspace } from '@house/editor-react';
import { BuildingIssues } from './BuildingIssues';
import { SpatialWarnings } from './SpatialWarnings';
export function InspectionPanel({
  element,
  select,
}: {
  element: Element | undefined;
  select: (id: string) => void;
}): ReactElement {
  const { building } = useWorkspace();
  return (
    <section>
      <h3>Relationships</h3>
      {element ? (
        <dl>
          <dt>Element</dt>
          <dd>
            {element.id} · {element.name}
          </dd>
          <dt>Floor</dt>
          <dd>{element.levelId ?? 'G'}</dd>
          {element.opening && (
            <>
              <dt>Host</dt>
              <dd>
                {element.opening.roomId} / {element.opening.wall}
              </dd>
            </>
          )}
          {element.circulation && (
            <>
              <dt>Connects</dt>
              <dd>
                {element.circulation.from} → {element.circulation.to}
              </dd>
            </>
          )}
        </dl>
      ) : (
        <p>Select an element to inspect its relationships.</p>
      )}
      <h3>Design feedback</h3>
      {building ? <BuildingIssues select={select} /> : <SpatialWarnings />}
      <small>Schematic model feedback; no regulatory or structural approval.</small>
    </section>
  );
}

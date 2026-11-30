import { RelationshipsPanel } from '../relationships/RelationshipsPanel';
import { ChoiceGroup, EmptyState } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { TypeInfo } from './TypeInfo';
import type { Element } from '@house/editor-state';
import { InspectorDetails } from './InspectorDetails';
import { InstanceFields } from './InstanceFields';
interface Props {
  element: Element | undefined;
}
export function Inspector({ element }: Props): ReactElement {
  const [scope, setScope] = useState('instance');
  return (
    <section className="inspector" aria-label="Properties">
      <h2>Properties</h2>
      {element ? (
        <>
          <div className="inspector-heading">
            <small>
              {element.kind.toUpperCase()} / {element.id}
            </small>
            <h3>{element.name}</h3>
          </div>
          <ChoiceGroup
            label="Property scope"
            value={scope}
            change={setScope}
            className="scope"
            options={[
              { id: 'instance', label: 'Instance' },
              { id: 'type', label: 'Type' },
              { id: 'relationships', label: 'Relationships' },
            ]}
          />
          {scope === 'relationships' ? (
            <RelationshipsPanel key={element.id} element={element} />
          ) : scope === 'instance' ? (
            <InstanceFields key={element.id} element={element} />
          ) : (
            <TypeInfo element={element} />
          )}
          <InspectorDetails />
        </>
      ) : (
        <EmptyState>
          Select an element to inspect its properties. Use Undo to restore a deleted
          element.
        </EmptyState>
      )}
    </section>
  );
}

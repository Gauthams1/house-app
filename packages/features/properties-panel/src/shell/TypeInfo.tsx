import type { ReactElement } from 'react';
import { assetCatalog, typeNames } from '@house/editor-state';
import type { Element } from '@house/editor-state';
export function TypeInfo({ element }: { element: Element }): ReactElement {
  const asset = assetCatalog.find((item): boolean => item.id === element.assetId);
  return (
    <div className="type-info">
      <h3>{asset?.name ?? typeNames[element.kind]}</h3>
      <p>Type definition · read only</p>
      <p>
        Instance edits affect only {element.id}. Shared type editing is a separate
        modelling feature.
      </p>
    </div>
  );
}

import { Disclosure } from '@house/ui';
import { useLevelName } from '@house/editor-react';
import type { ReactElement } from 'react';
export function InspectorDetails(): ReactElement {
  return (
    <>
      <Disclosure summary={<> BIM details </>}>
        <dl>
          <dt>Level</dt>
          <dd>{useLevelName()}</dd>
          <dt>Ownership</dt>
          <dd>Architect</dd>
          <dt>Classification</dt>
          <dd>Not assigned</dd>
        </dl>
      </Disclosure>
      <div className="impact">
        <strong>Drawing impact</strong>
        <p>SVG/CSV export uses current model data.</p>
        <p>Project JSON retains exact SI dimensions.</p>
      </div>
    </>
  );
}

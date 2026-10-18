import { Checkbox } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { ModelElement } from '@house/project-model';
import { HostFields } from './HostFields';
import { LocalFields } from './LocalFields';
interface Props {
  element: ModelElement;
  elements: ModelElement[];
}
export function AttachmentFields({ element, elements }: Props): ReactElement {
  const [keepWorld, setKeepWorld] = useState(!element.attachment);
  return (
    <>
      <HostFields element={element} elements={elements} />
      <label className="relationship-keep-world">
        <Checkbox
          name="keepWorld"
          checked={keepWorld}
          onCheckedChange={(event): void => {
            setKeepWorld(event);
          }}
        />{' '}
        Keep current world placement
      </label>
      <small>
        {keepWorld
          ? 'Local values are calculated when you preview. Uncheck to edit them.'
          : 'Offsets use the host axes; Z is vertical, in metres.'}
      </small>
      <LocalFields element={element} disabled={keepWorld} />
    </>
  );
}

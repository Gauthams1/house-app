import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
import type { ModelElement } from '@house/project-model';
export function HostFields({
  element,
  elements,
}: {
  element: ModelElement;
  elements: ModelElement[];
}): ReactElement {
  return (
    <>
      <label>
        Host
        <NativeSelect
          name="hostId"
          defaultValue={element.attachment?.hostId ?? ''}
          required
        >
          <option value="" disabled>
            Choose a host on this floor
          </option>
          {elements
            .filter(
              (e) =>
                e.id !== element.id && (e.levelId ?? 'G') === (element.levelId ?? 'G'),
            )
            .map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} · {e.id}
              </option>
            ))}
        </NativeSelect>
      </label>
      <label>
        Host reference
        <NativeSelect name="frame" defaultValue={element.attachment?.frame ?? 'origin'}>
          <option value="origin">Origin / base</option>
          <option value="top">Top (base + host height)</option>
        </NativeSelect>
      </label>
    </>
  );
}

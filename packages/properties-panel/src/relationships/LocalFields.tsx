import { Input } from '@house/ui';
import type { ReactElement } from 'react';
import type { ModelElement } from '@house/project-model';
export function LocalFields({
  element,
  disabled,
}: {
  element: ModelElement;
  disabled: boolean;
}): ReactElement {
  const local = element.attachment?.local ?? { x: 0, y: 0, z: 0, rotation: 0 };
  return (
    <div className="numeric-fields">
      {(['x', 'y', 'z', 'rotation'] as const).map((field) => (
        <label key={field}>
          {field === 'rotation'
            ? 'Relative rotation (°)'
            : `Local ${field.toUpperCase()} (m)`}
          <Input
            name={field}
            type="number"
            step="any"
            required
            disabled={disabled}
            defaultValue={local[field]}
            min={field === 'rotation' ? -36000 : -100}
            max={field === 'rotation' ? 36000 : 100}
          />
        </label>
      ))}
    </div>
  );
}

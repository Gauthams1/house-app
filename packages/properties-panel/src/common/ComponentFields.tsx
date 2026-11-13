import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { componentTypes } from '@house/project-model';
import { useBuildingCommand } from '@house/editor-react';
import { CommitNumber, NativeSelect } from '@house/ui';
export function ComponentFields({
  element: e,
}: {
  element: Element;
}): ReactElement | null {
  const command = useBuildingCommand();
  const a = e.architecture;
  if (!a) return null;
  const update = (changes: Partial<typeof a>, inline = false): string =>
    command(
      { type: 'element', element: { ...e, architecture: { ...a, ...changes } } },
      inline,
    );
  return (
    <>
      <label>
        Component type
        <NativeSelect
          value={a.type}
          onChange={(ev): void => {
            const type = componentTypes.find((t): boolean => t === ev.target.value);
            if (type) update({ type });
          }}
        >
          {componentTypes.map((t): ReactElement => (
            <option key={t}>{t}</option>
          ))}
        </NativeSelect>
      </label>
      <CommitNumber
        label="Offset from floor (m)"
        value={a.offset}
        commit={(offset): string => update({ offset }, true)}
      />
      <label>
        Position anchor
        <NativeSelect
          value={a.anchor}
          onChange={(ev): void => {
            update({ anchor: ev.target.value === 'site' ? 'site' : 'building' });
          }}
        >
          <option value="building">Building</option>
          <option value="site">Site</option>
        </NativeSelect>
      </label>
    </>
  );
}

import { NativeSelect } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { areaLabel } from '@house/editor-react';
import type { ReactElement } from 'react';
import { assetCatalog } from '@house/editor-state';
import type { Element } from '@house/editor-state';
interface Props {
  element: Element;
  commit: (element: Element) => void;
}
export function FinishField({ element, commit }: Props): ReactElement | null {
  const preferences = usePreferences();
  if (element.kind !== 'room') return null;
  return (
    <>
      <label>
        Floor finish
        <NativeSelect
          value={element.material}
          onChange={(event): void => {
            commit({ ...element, material: event.target.value });
          }}
        >
          <option value="timber">MAT-005 · Timber (starter)</option>
          <option value="stone">Plain stone fill</option>
          {assetCatalog
            .filter((asset): boolean => Boolean(asset.texture))
            .map((asset): ReactElement => (
              <option key={asset.id} value={asset.id}>
                {asset.id} · {asset.name}
              </option>
            ))}
        </NativeSelect>
      </label>
      <p className="area">{areaLabel(element.width * element.depth, preferences)}</p>
    </>
  );
}

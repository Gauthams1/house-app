import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
import { assetCatalog } from '@house/editor-state';
interface Props {
  category: string;
  setCategory: (value: string) => void;
}
export function AssetCategory({ category, setCategory }: Props): ReactElement {
  return (
    <label>
      Category
      <NativeSelect
        value={category}
        onChange={(event): void => {
          setCategory(event.target.value);
        }}
      >
        {['All', ...new Set(assetCatalog.map((asset): string => asset.category))].map(
          (item): ReactElement => (
            <option key={item}>{item}</option>
          ),
        )}
      </NativeSelect>
    </label>
  );
}

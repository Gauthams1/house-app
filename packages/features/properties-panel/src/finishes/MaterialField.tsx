import type { ReactElement } from 'react';
import { useSelected } from '../edit/SelectedElement';
import { FinishField } from './FinishField';
import { partMaterials } from './finish-look';
/** What a building part is made of. Your own words are kept, but 3D shows them plain. */
export function MaterialField(): ReactElement {
  const { element, edit } = useSelected();
  return (
    <FinishField
      label="Material"
      value={element.material}
      finishes={partMaterials}
      find="Find or enter a material"
      custom
      change={(material) => edit((e) => ({ ...e, material: material.slice(0, 80) }))}
    />
  );
}

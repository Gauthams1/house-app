import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { usePreferences } from '@house/editor-react';
import type { AssetRecord } from '@house/editor-state';
import { Icon } from '@house/ui';
import type { IconName } from '@house/ui';
import type { LibraryItem } from '../inventory/library-items';
import { pictureSize } from './picture-size';
/** Draws an item as it looks on a plan. */
export type DrawItem = (asset: AssetRecord) => ReactNode;
/** What has no look of its own shows what kind of thing it is. */
const kinds: Partial<Record<string, IconName>> = {
  Environment: 'environment',
  Materials: 'finish',
  'Architectural fixtures': 'frame',
};
interface Props {
  item: LibraryItem;
  draw: DrawItem;
}
/** An object as the plan draws it, a material as it is. */
export function ItemPicture({ item, draw }: Props): ReactElement {
  const { asset, placeable, category } = item;
  if (asset.texture) return <Swatch src={asset.texture} />;
  if (!placeable) return <Icon name={kinds[category] ?? 'building'} />;
  // The drawing has a small margin around the footprint.
  const side = pictureSize(item) * 1.06;
  return <span style={{ width: side, height: side }}>{draw(asset)}</span>;
}
function Swatch({ src }: { src: string }): ReactElement {
  const { thumbnailMode } = usePreferences();
  const [broken, setBroken] = useState(false);
  if (broken) return <Icon name="finish" />;
  return (
    <img
      src={src}
      alt=""
      loading={thumbnailMode}
      decoding="async"
      draggable={false}
      onError={(): void => {
        setBroken(true);
      }}
    />
  );
}

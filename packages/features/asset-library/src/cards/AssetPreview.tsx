import type { ReactElement } from 'react';
import type { AssetRecord, Preferences } from '@house/editor-state';
import { Icon } from '@house/ui';
interface Props {
  asset: AssetRecord;
  loading: Preferences['thumbnailMode'];
  placeable: boolean;
}
export function AssetPreview({ asset, loading, placeable }: Props): ReactElement {
  return (
    <div className="asset-preview">
      {asset.texture ? (
        <img loading={loading} src={asset.texture} alt={asset.name} />
      ) : (
        <span className="footprint-symbol">
          <Icon name={placeable ? 'library' : 'model'} />
        </span>
      )}
    </div>
  );
}

import { Card } from '@house/ui';
import { Button } from '@house/ui';
import { AssetPreview } from './AssetPreview';
import { usePreferences } from '@house/editor-react';
import type { ReactElement } from 'react';
import { isPlaceable } from '@house/editor-state';
import type { AssetRecord, Element } from '@house/editor-state';
import { useAssetAction } from '../placement/useAssetAction';
interface Props {
  asset: AssetRecord;
  selected: Element | undefined;
  onPlaced: (id: string) => void;
}
export function AssetCard({ asset, selected, onPlaced }: Props): ReactElement {
  const preferences = usePreferences();
  const act = useAssetAction(selected, onPlaced);
  const placeable = isPlaceable(asset);
  return (
    <Card className="asset-card">
      <AssetPreview
        asset={asset}
        loading={preferences.thumbnailMode}
        placeable={placeable}
      />
      <small>
        {asset.id} · {asset.category}
      </small>
      <strong>{asset.name}</strong>
      <AssetSource asset={asset} />
      {asset.texture ? (
        <Button
          type="button"
          disabled={selected?.kind !== 'room' || preferences.role === 'reviewer'}
          onClick={(): void => {
            act(asset);
          }}
        >
          Apply {asset.id} floor
        </Button>
      ) : placeable ? (
        <Button
          type="button"
          disabled={preferences.role === 'reviewer'}
          onClick={(): void => {
            act(asset);
          }}
        >
          Place {asset.id}
        </Button>
      ) : (
        <span className="asset-status">
          {asset.status.replaceAll('-', ' ')} · catalog only
        </span>
      )}
      {placeable && (
        <small>
          {asset.width.toFixed(2)} × {asset.depth.toFixed(2)} m ·{' '}
          {asset.kind === 'builtin' ? 'Detailed 3D geometry' : '2D + 3D'}
        </small>
      )}
    </Card>
  );
}

function AssetSource({ asset }: { asset: AssetRecord }): ReactElement {
  return (
    <small>
      {asset.source} · {asset.license}
    </small>
  );
}

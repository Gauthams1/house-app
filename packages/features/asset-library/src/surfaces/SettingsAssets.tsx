import { Input, Button } from '@house/ui';
import { catalogSummary } from '../catalog/catalog-summary';
import { SettingsAssetList } from '../inventory/SettingsAssetList';
import { usePreferences } from '@house/editor-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { assetCatalog } from '@house/editor-state';
export function SettingsAssets(): ReactElement {
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(false);
  const p = usePreferences();
  const matches = assetCatalog.filter(
    (asset): boolean =>
      (!favorites || p.favorites.includes(asset.id)) &&
      `${asset.id} ${asset.name} ${asset.category}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <div>
      <div className="asset-summary">
        <strong>{catalogSummary.total} catalog entries</strong>
        <span>
          {catalogSummary.textures} textures · {catalogSummary.models} models · offline
          copies
        </span>
      </div>
      <p>
        Browse provenance and availability here. Use Add assets in Design to place objects
        or apply finishes.
      </p>
      <label>
        Search inventory
        <Input
          type="search"
          value={query}
          onChange={(event): void => {
            setQuery(event.target.value);
          }}
          placeholder="Name, category or asset ID"
        />
      </label>
      <Button
        type="button"
        aria-pressed={favorites}
        onClick={(): void => {
          setFavorites(!favorites);
        }}
      >
        Favorites only
      </Button>
      <SettingsAssetList matches={matches} />
    </div>
  );
}

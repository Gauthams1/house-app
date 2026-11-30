import { Disclosure } from '@house/ui';
import type { ReactElement } from 'react';
import type { AssetRecord } from '@house/editor-state';
import { AssetFavorite } from '../favorites/AssetFavorite';
import { usePreferences } from '@house/editor-react';
export function SettingsAssetList({ matches }: { matches: AssetRecord[] }): ReactElement {
  const p = usePreferences();
  return (
    <div className="settings-asset-list">
      {matches.map((a): ReactElement => (
        <article className="settings-asset" key={a.id}>
          {a.texture ? (
            <img loading={p.thumbnailMode} src={a.texture} alt={a.name} />
          ) : (
            <svg viewBox="0 0 80 80" role="img" aria-label={`${a.name} plan footprint`}>
              <rect x="12" y="22" width="56" height="36" rx="2" />
              <path d="M16 30h48 M40 30v24" />
            </svg>
          )}
          <div>
            <strong>{a.name}</strong>
            <small>
              {a.id} · {a.category} ·{' '}
              {a.texture || a.model ? 'Available locally' : 'Unavailable · catalog only'}
            </small>
            {a.model && (
              <small>
                {a.width.toFixed(2)} × {a.depth.toFixed(2)} m · measured footprint
              </small>
            )}
            <small>
              {a.source} · {a.license}
            </small>
            <AssetFavorite id={a.id} />
            <Disclosure summary={<> Details </>}>
              <p>
                {a.status.replaceAll('-', ' ')} ·{' '}
                {a.model
                  ? '2D placement available; native 3D view is future work.'
                  : a.texture
                    ? 'Apply as a room finish from Design.'
                    : 'No local file available for placement.'}
              </p>
            </Disclosure>
          </div>
        </article>
      ))}
      {!matches.length && <p>No matching assets. Try another search.</p>}
    </div>
  );
}

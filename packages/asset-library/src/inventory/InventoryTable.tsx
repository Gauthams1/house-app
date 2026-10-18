import { AssetFavorite } from '../favorites/AssetFavorite';
import type { ReactElement } from 'react';
import type { AssetRecord } from '@house/editor-state';
export function InventoryTable({ matches }: { matches: AssetRecord[] }): ReactElement {
  return (
    <div className="inventory-scroll">
      <table>
        <thead>
          <tr>
            <th>Asset</th>
            <th>Category</th>
            <th>Availability</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {matches.map((asset): ReactElement => (
            <tr key={asset.id}>
              <td>
                <strong>{asset.id}</strong>
                <br />
                {asset.name}
                <AssetFavorite id={asset.id} />
              </td>
              <td>{asset.category}</td>
              <td>
                {asset.texture || asset.model
                  ? 'Local ready'
                  : asset.status.replaceAll('-', ' ')}
              </td>
              <td>
                {asset.source}
                <br />
                <small>{asset.license}</small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!matches.length && <p>No matching assets.</p>}
    </div>
  );
}

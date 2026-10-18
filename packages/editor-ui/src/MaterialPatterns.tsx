import { usePreferences } from '@house/editor-react';
import type { ReactElement } from 'react';
import { assetCatalog } from '@house/editor-state';
export function MaterialPatterns({ prefix = '' }: { prefix?: string }): ReactElement {
  const repeat = usePreferences().textureRepeat * 50;
  return (
    <defs>
      {assetCatalog
        .filter((asset): boolean => Boolean(asset.texture))
        .map((asset): ReactElement => (
          <pattern
            key={asset.id}
            id={prefix + asset.id}
            width={repeat}
            height={repeat}
            patternUnits="userSpaceOnUse"
          >
            <image href={asset.texture} width={repeat} height={repeat} />
          </pattern>
        ))}
      <pattern
        id={prefix + 'timber'}
        width={repeat}
        height={repeat}
        patternUnits="userSpaceOnUse"
      >
        <image href="./materials/timber.webp" width={repeat} height={repeat} />
      </pattern>
    </defs>
  );
}

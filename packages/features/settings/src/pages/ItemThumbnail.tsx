import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { hasPicture, isDrawn, noteDrawn } from '@house/asset-library';
import type { LibraryItem } from '@house/asset-library';
import { usePreferences } from '@house/editor-react';
import { Icon } from '@house/ui';
import type { IconName } from '@house/ui';
import { useSettingsServices } from '../services/SettingsServices';
/** Items without a footprint or an image of their own show what kind of thing they are. */
const kinds: Partial<Record<string, IconName>> = {
  Environment: 'environment',
  Materials: 'finish',
  'Architectural fixtures': 'door',
  'Building parts': 'building',
};
/** Drawn a little before it scrolls into sight, or at once when Performance says so. */
export function ItemThumbnail({ item }: { item: LibraryItem }): ReactElement {
  const { draw } = useSettingsServices();
  const { thumbnailMode } = usePreferences();
  const [seen, setSeen] = useState(() => isDrawn(item.id));
  const drawn = seen || thumbnailMode === 'eager';
  const watch = useCallback(
    (element: HTMLElement | null): (() => void) | undefined => {
      if (!element || drawn) return undefined;
      const observer = new IntersectionObserver(
        ([entry]): void => {
          if (entry?.isIntersecting) setSeen(true);
        },
        { root: element.closest('.result-list'), rootMargin: '300px' },
      );
      observer.observe(element);
      return (): void => {
        observer.disconnect();
      };
    },
    [drawn],
  );
  useEffect((): void => {
    if (drawn) noteDrawn(item.id);
  }, [drawn, item.id]);
  return (
    <span className="item-thumbnail" ref={watch}>
      {drawn && (hasPicture(item) ? draw.item(item.asset) : <KindIcon item={item} />)}
    </span>
  );
}
function KindIcon({ item }: { item: LibraryItem }): ReactElement {
  return <Icon name={kinds[item.category] ?? 'library'} />;
}

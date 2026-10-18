import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { preferencesChanged } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { useEditorDispatch } from '@house/editor-react';
export function AssetFavorite({ id }: { id: string }): ReactElement {
  const p = usePreferences();
  const dispatch = useEditorDispatch();
  const favorite = p.favorites.includes(id);
  return (
    <Button
      type="button"
      aria-pressed={favorite}
      onClick={(): void => {
        dispatch(
          preferencesChanged({
            ...p,
            favorites: favorite
              ? p.favorites.filter((value): boolean => value !== id)
              : [...p.favorites, id],
          }),
        );
      }}
    >
      {favorite ? '★' : '☆'} Favorite {id}
    </Button>
  );
}

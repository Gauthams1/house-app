import type { ReactElement } from 'react';
import { useEditorDispatch, usePreferences } from '@house/editor-react';
import { preferencesChanged, preferencesSchema } from '@house/editor-state';
import { IconButton } from '@house/ui';
/** A favourite stands at the front of its list. */
export function AssetFavorite({ id }: { id: string }): ReactElement {
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  const { favorites } = preferences;
  const on = favorites.includes(id);
  const next = {
    ...preferences,
    favorites: on ? favorites.filter((other) => other !== id) : [...favorites, id],
  };
  const fits = preferencesSchema.safeParse(next).success;
  const label = on ? 'Remove from favourites' : 'Add to favourites';
  return (
    <IconButton
      icon={on ? 'favourite-on' : 'favourite'}
      label={
        fits ? label : 'You have as many favourites as Home keeps. Remove one first.'
      }
      disabled={!fits}
      onClick={(): void => {
        dispatch(preferencesChanged(next));
      }}
    />
  );
}

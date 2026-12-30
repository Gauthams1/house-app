import type { ReactElement } from 'react';
import { useDispatch } from 'react-redux';
import { useIsDark } from '@house/editor-react';
import { themeChanged } from '@house/editor-state';
import type { AppDispatch } from '@house/editor-state';
import { IconButton } from '@house/ui';
/** Settings → Appearance also offers to follow the system. */
export function ThemeSwitch(): ReactElement {
  const dispatch = useDispatch<AppDispatch>();
  const dark = useIsDark();
  return (
    <IconButton
      icon={dark ? 'sun' : 'moon'}
      label={dark ? 'Use light theme' : 'Use dark theme'}
      onClick={(): void => {
        dispatch(themeChanged(dark ? 'light' : 'dark'));
      }}
    />
  );
}

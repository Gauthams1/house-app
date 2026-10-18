import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { themeChanged } from '@house/editor-state';
import type { AppDispatch, RootState } from '@house/editor-state';
export function ThemeControl(): ReactElement {
  const dispatch = useDispatch<AppDispatch>();
  const theme = useSelector(
    (state: RootState): RootState['ui']['theme'] => state.ui.theme,
  );
  return (
    <div className="theme-control" role="group" aria-label="Appearance">
      {(['light', 'dark', 'system'] as const).map((mode): ReactElement => (
        <Button
          type="button"
          key={mode}
          aria-pressed={theme === mode}
          onClick={(): void => {
            dispatch(themeChanged(mode));
          }}
        >
          {mode.charAt(0).toUpperCase() + mode.slice(1)}
        </Button>
      ))}
      <small>
        System follows your Mac appearance, including changes while House is open.
      </small>
    </div>
  );
}

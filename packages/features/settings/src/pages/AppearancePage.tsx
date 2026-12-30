import type { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import { themeChanged } from '@house/editor-state';
import type { RootState } from '@house/editor-state';
import {
  useEditorDispatch,
  useIsDark,
  useLevelName,
  usePreferences,
} from '@house/editor-react';
import { Page } from '../layout/Page';
import { Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { sheetText } from '../registry/preference-option';
import { useSettingsServices } from '../services/SettingsServices';
type Theme = RootState['ui']['theme'];
/** System shows both: it follows the Mac. */
const themes: { id: Theme; label: string; shows: ('light' | 'dark')[] }[] = [
  { id: 'light', label: 'Light', shows: ['light'] },
  { id: 'dark', label: 'Dark', shows: ['dark'] },
  { id: 'system', label: 'System', shows: ['light', 'dark'] },
];
export function AppearancePage(): ReactElement {
  const { draw } = useSettingsServices();
  const theme = useIsDark() ? 'Dark' : 'Light';
  return (
    <Page
      id="appearance"
      drawing
      result={
        <Result
          title={useLevelName()}
          note={sheetText(usePreferences())}
          left={`Canvas · ${theme}`}
          right="Drawing paper"
        >
          <div className="settings-pair">
            <div className="settings-picture">{draw.plan()}</div>
            <div className="settings-sheet">{draw.sheet()}</div>
          </div>
        </Result>
      }
    >
      <Section title="Appearance of Home">
        <ThemeTiles />
      </Section>
      <Section title="Drawing paper">
        <Hint>Exported sheets are always white.</Hint>
      </Section>
    </Page>
  );
}
function ThemeTiles(): ReactElement {
  const { draw } = useSettingsServices();
  const dispatch = useEditorDispatch();
  const chosen = useSelector((state: RootState): Theme => state.ui.theme);
  return (
    <div className="theme-tiles" role="group" aria-label="Appearance of Home">
      {themes.map(({ id, label, shows }) => (
        <button
          type="button"
          key={id}
          aria-pressed={chosen === id}
          onClick={(): void => {
            dispatch(themeChanged(id));
          }}
        >
          <span className="theme-picture" aria-hidden="true">
            {shows.map((theme) => (
              <span key={theme} data-theme={theme}>
                {draw.plan()}
              </span>
            ))}
          </span>
          {label}
        </button>
      ))}
    </div>
  );
}

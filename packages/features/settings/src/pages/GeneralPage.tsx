import type { ReactElement } from 'react';
import { useLevelName, usePreferences } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { sheetText } from '../registry/preference-option';
import { useSettingsServices } from '../services/SettingsServices';
export function GeneralPage(): ReactElement {
  const { draw } = useSettingsServices();
  const preferences = usePreferences();
  const readOnly = preferences.role === 'reviewer';
  return (
    <Page
      id="general"
      drawing
      result={
        <Result
          title="Drawing title block"
          note={sheetText(preferences)}
          left={useLevelName()}
          right="Schematic draft"
        >
          <div className="settings-sheet">{draw.sheet()}</div>
        </Result>
      }
    >
      <Section title="Your practice">
        <div className="settings-two" data-wide>
          <Preference name="office" />
          <Preference name="author" />
        </div>
        <Hint>Shown in drawing title blocks.</Hint>
      </Section>
      <Section title="Current project">
        <Preference name="projectName" disabled={readOnly} />
        {readOnly && <Hint>Reviewers can't rename the project.</Hint>}
      </Section>
    </Page>
  );
}

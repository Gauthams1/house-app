import type { ReactElement } from 'react';
import { areaLabel, lengthLabel, usePreferences } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { preferenceOption } from '../registry/preference-option';
import { useSettingsServices } from '../services/SettingsServices';
export function DefaultsPage(): ReactElement {
  const { draw, control } = useSettingsServices();
  const p = usePreferences();
  const sides = [p.defaultWidth, p.defaultDepth].map((m) => lengthLabel(m, p));
  return (
    <Page
      id="defaults"
      drawing
      result={
        <Result
          title="First room"
          note={preferenceOption('defaultFinish', p.defaultFinish)}
          left={sides.join(' × ')}
          right={areaLabel(p.defaultWidth * p.defaultDepth, p)}
        >
          {draw.firstRoom()}
        </Result>
      }
    >
      <Section title="First room">
        <div className="settings-two">
          <Preference name="defaultWidth" />
          <Preference name="defaultDepth" />
        </div>
        <Preference name="defaultFinish" />
        <Hint>For new projects only.</Hint>
      </Section>
      {control('new-project')}
    </Page>
  );
}

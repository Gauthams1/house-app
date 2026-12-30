import type { ReactElement } from 'react';
import { useLevelName, usePreferences } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { sheetText } from '../registry/preference-option';
import { useSettingsServices } from '../services/SettingsServices';
export function DrawingsPage(): ReactElement {
  return (
    <Page id="drawings" drawing result={<SheetResult />}>
      <Section title="Sheet & linework">
        <Preference name="sheet" />
        <Preference name="scale" />
        <Preference name="lineWeight" />
      </Section>
      <Section title="Export a drawing">
        {useSettingsServices().control('export-drawing')}
        <Hint>Drawings (SVG) export on white paper.</Hint>
      </Section>
      <WallQuantities />
    </Page>
  );
}
/** The same on Drawing standards and on Export: wall quantities, and what each file is. */
export function WallQuantities(): ReactElement {
  return (
    <>
      <Section title="Wall quantities">
        {useSettingsServices().control('export-walls')}
        <Hint>
          Shared walls at right angles count once and net areas exclude doors and windows;
          quantities are estimates.
        </Hint>
      </Section>
      <Hint>
        A drawing shows the current floor to scale; a schedule (CSV) is in metric units; a
        project file reopens in Home. IFC, DWG and BCF aren't supported.
      </Hint>
    </>
  );
}
/** The open floor on its sheet, and whether it fits. */
export function SheetResult(): ReactElement {
  const { draw } = useSettingsServices();
  const preferences = usePreferences();
  return (
    <Result
      title={useLevelName()}
      note={sheetText(preferences)}
      left={draw.sheetNote()}
      right={`${String(preferences.lineWeight)} mm`}
    >
      <div className="settings-sheet">{draw.sheet()}</div>
    </Result>
  );
}

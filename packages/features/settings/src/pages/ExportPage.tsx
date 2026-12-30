import { useMemo } from 'react';
import type { ReactElement } from 'react';
import type { Preferences } from '@house/editor-state';
import { usePreferences, useWorkspace } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Code, Plate, Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { useSettingsServices } from '../services/SettingsServices';
import { SheetResult, WallQuantities } from './DrawingsPage';
import { scheduleRows } from './element-text';
const previews: Record<Preferences['exportFormat'], () => ReactElement> = {
  json: ProjectText,
  svg: SheetResult,
  csv: ScheduleTable,
};
export function ExportPage(): ReactElement {
  const Preview = previews[usePreferences().exportFormat];
  return (
    <Page id="exchange" result={<Preview />}>
      <Section title="Export format">
        <Preference name="exportFormat" />
        {useSettingsServices().control('export-file')}
        <Hint>
          A drawing shows the current floor to scale; a schedule (CSV) is in metric units;
          a project file reopens in Home. IFC, DWG and BCF aren't supported.
        </Hint>
      </Section>
      <WallQuantities />
    </Page>
  );
}
/** Enough to recognise the file by. */
const PREVIEW = 2000;
function ProjectText(): ReactElement {
  const { projectName: name } = usePreferences();
  const { elements, building } = useWorkspace();
  const text = useMemo(
    () => JSON.stringify({ version: 1, name, elements, building }, null, 2),
    [name, elements, building],
  );
  return (
    <Result title="Project file preview" note={`First ${String(PREVIEW)} characters`}>
      <Plate>
        <Code label="Project file preview">{text.slice(0, PREVIEW)}</Code>
      </Plate>
    </Result>
  );
}
const ROWS = 20;
function ScheduleTable(): ReactElement {
  const { elements, building } = useWorkspace();
  const rows = scheduleRows(elements.slice(0, ROWS), building);
  return (
    <Result
      title="Element schedule"
      note={`${String(elements.length)} elements · First ${String(ROWS)} rows`}
      left="The file also holds position, rotation, floor height, material and finishes."
    >
      <Plate>
        <table className="settings-table">
          <thead>
            <tr>
              {['Floor', 'Element', 'Type', 'Width (m)', 'Depth (m)'].map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, cells }) => (
              <tr key={id}>
                {cells.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Plate>
    </Result>
  );
}

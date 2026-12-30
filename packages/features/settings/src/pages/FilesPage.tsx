import { useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Facts, Plate, PlateSection, Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { useSettingsServices } from '../services/SettingsServices';
export function FilesPage(): ReactElement {
  const { control } = useSettingsServices();
  const { localRecovery } = usePreferences();
  return (
    <Page id="files" result={<StoredFiles />}>
      <Section title="Project file">
        {!localRecovery && (
          <p className="settings-warning">
            Saving is off, so projects are lost when you close or reload Home. Turn on
            Keep earlier versions in Privacy to save them again.
          </p>
        )}
        {control('project-file')}
      </Section>
      <Section title="Earlier versions">
        <Preference name="autosave" />
        <Preference name="recoveryCount" />
        {control('earlier-version')}
        <Hint>
          {window.houseDesktop
            ? 'Versions kept in Home are separate from project files on your Mac.'
            : 'Versions kept in this browser are separate from project files on your Mac.'}
        </Hint>
      </Section>
    </Page>
  );
}
function StoredFiles(): ReactElement {
  const services = useSettingsServices();
  const { projectName, autosave, localRecovery, recoveryCount } = usePreferences();
  const id = useSyncExternalStore(
    services.subscribeProjects,
    services.projectId,
    services.projectId,
  );
  const projects = services.projects();
  const savedAt = projects.find((project) => project.id === id)?.savedAt;
  const versions = `${String(services.checkpoints().length)} of ${String(recoveryCount)}`;
  return (
    <Result
      title="On this device"
      note={window.houseDesktop ? 'Home for macOS' : 'This browser'}
    >
      <Plate>
        <PlateSection title={projectName}>
          <Facts
            facts={[
              ['Last change', savedAt ? timeText(savedAt) : 'None'],
              ['Autosave', autosave && localRecovery ? 'On' : 'Off'],
              ['Earlier versions', localRecovery ? versions : 'Off'],
              ['Projects on this device', String(projects.length)],
            ]}
          />
        </PlateSection>
        <PlateSection title="On your Mac">
          <Hint>
            {window.houseDesktop
              ? 'Save writes this project to its file. A copy keeps the file you work in.'
              : 'Save a copy to keep a separate project file outside this browser.'}
          </Hint>
        </PlateSection>
      </Plate>
    </Result>
  );
}
const clock = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
/** 30 Dec 2026, 16:05. */
export function timeText(time: number): string {
  return clock.format(time);
}

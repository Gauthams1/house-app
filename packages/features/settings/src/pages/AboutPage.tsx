import { useState } from 'react';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { Button, ConfirmationDialog } from '@house/ui';
import { licenceCounts, licenceCredits, TRADEMARKS } from '@house/asset-library';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Code, Facts, Plate, PlateSection, Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { notice } from '../services/notice';
import { useSettingsServices } from '../services/SettingsServices';
import { UpdateCheck } from './UpdateCheck';
export function AboutPage(): ReactElement {
  return (
    <Page id="about" result={<AboutHome />}>
      <Section title="Home">
        <Diagnostics />
        <Hint>
          Holds the version, the number of elements and undo steps, your role and the
          system. No names, geometry or passwords.
        </Hint>
      </Section>
      <Section title="Updates">
        <UpdateCheck />
      </Section>
      <Section title="Developer tools">
        <Preference name="developerMode" />
        <Hint>Shows Tickets and UI components in Settings.</Hint>
      </Section>
    </Page>
  );
}
function Diagnostics(): ReactElement {
  const store = useStore<RootState>();
  const { download, version } = useSettingsServices();
  return (
    <Button
      type="button"
      onClick={(): void => {
        const { workspace, preferences } = store.getState();
        const facts = {
          version,
          elements: workspace.elements.length,
          history: workspace.past.length,
          role: preferences.role,
          platform: window.houseDesktop?.platform ?? 'browser',
        };
        const text = JSON.stringify(facts, null, 2);
        download('home-diagnostics.json', text, 'application/json').then(
          (name) => {
            if (name) notice.say('Diagnostics exported');
          },
          () => {
            notice.say(
              "The file couldn't be saved. Try again, or choose another folder.",
            );
          },
        );
      }}
    >
      Export diagnostics
    </Button>
  );
}
function AboutHome(): ReactElement {
  const { draw, version } = useSettingsServices();
  return (
    <Result title="About Home">
      <Plate>
        <PlateSection>
          {draw.mark()}
          Version {version}
        </PlateSection>
        <PlateSection title="Licences">
          <Facts
            facts={[
              ['Archivo', <LicenceText key="a" font="archivo" name="Archivo" />],
              [
                'National Park',
                <LicenceText key="n" font="national-park" name="National Park" />,
              ],
            ]}
          />
        </PlateSection>
        <PlateSection title="Library items">
          <Facts
            facts={licenceCounts.map(([licence, items]) => [
              licence,
              `${String(items)} ${items === 1 ? 'item' : 'items'}`,
            ])}
          />
          {licenceCredits.map((credit) => (
            <Hint key={credit}>{credit}</Hint>
          ))}
          <Hint>{TRADEMARKS}</Hint>
        </PlateSection>
      </Plate>
    </Result>
  );
}
/** Opens the licence that ships with the app, so it can be read offline. */
function LicenceText({ font, name }: { font: string; name: string }): ReactElement {
  const [text, setText] = useState('');
  async function open(): Promise<void> {
    try {
      const file = await fetch(`./third-party/${font}-LICENSE.txt`);
      setText(await file.text());
    } catch {
      setText('Could not open the licence text.');
    }
  }
  return (
    <>
      <Button
        type="button"
        variant="link"
        aria-label={`SIL Open Font License 1.1, ${name}`}
        onClick={(): void => {
          void open();
        }}
      >
        SIL Open Font License 1.1
      </Button>
      {text && (
        <ConfirmationDialog
          title={name}
          close={(): void => {
            setText('');
          }}
        >
          <Code label={`${name} licence`}>{text}</Code>
        </ConfirmationDialog>
      )}
    </>
  );
}

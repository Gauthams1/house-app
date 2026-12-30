import { useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { assetCatalog } from '@house/editor-state';
import { usePreferences, useWorkspace } from '@house/editor-react';
import { drawnItems, subscribeDrawnItems } from '@house/asset-library';
import { Plate, PlateSection, Result } from '../layout/Result';
import { Hint } from '../layout/Section';
interface Props {
  /** Earlier versions, and the projects they belong to. */
  versions: number;
  projects: number;
}
/** What Home keeps, how much of it there is, and how to be rid of it. */
export function StoredData({ versions, projects }: Props): ReactElement {
  const preferences = usePreferences();
  const { elements } = useWorkspace();
  const thumbnails = useSyncExternalStore(subscribeDrawnItems, drawnItems, drawnItems);
  const place = window.houseDesktop ? 'Home on this Mac' : 'Browser storage';
  const bytes = new Blob([JSON.stringify(preferences)]).size;
  return (
    <Result title="What is kept on this device">
      <Plate>
        <PlateSection title="Project">
          <p>
            {[place, preferences.projectName, count(elements.length, 'element')].join(
              ' · ',
            )}
          </p>
          <Hint>Move the project to Trash in Projects.</Hint>
        </PlateSection>
        <PlateSection title="Preferences">
          <p>
            {place} · {bytes.toLocaleString('en-GB')} bytes
          </p>
          <Hint>Reset preferences.</Hint>
        </PlateSection>
        <PlateSection title="Earlier versions">
          <p>
            {place} · {count(versions, 'version')}
            {projects > 1 && ` of ${String(projects)} projects`}
          </p>
          <Hint>Delete earlier versions or turn off Keep earlier versions.</Hint>
        </PlateSection>
        <PlateSection title="Team and notes">
          <p>
            {place} · {count(preferences.members.length, 'person', 'people')} ·{' '}
            {count(preferences.reviews.length, 'note')}
          </p>
          <Hint>Remove people and notes in Collaboration.</Hint>
        </PlateSection>
        <PlateSection title="Thumbnails">
          <p>
            Memory · {thumbnails} of {assetCatalog.length} drawn
          </p>
          <Hint>Gone when you close {window.houseDesktop ? 'Home' : 'this tab'}.</Hint>
        </PlateSection>
      </Plate>
    </Result>
  );
}
function count(amount: number, one: string, many = `${one}s`): string {
  return `${String(amount)} ${amount === 1 ? one : many}`;
}

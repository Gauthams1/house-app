import { useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { assetCatalog } from '@house/editor-state';
import { usePreferences, useWorkspace } from '@house/editor-react';
import { drawnItems, subscribeDrawnItems } from '@house/asset-library';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Facts, Plate, PlateSection, Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
export function PerformancePage(): ReactElement {
  const { projectName, historyLimit } = usePreferences();
  const { past, elements, building } = useWorkspace();
  const thumbnails = useSyncExternalStore(subscribeDrawnItems, drawnItems, drawnItems);
  return (
    <Page
      id="performance"
      result={
        <Result title="In use now" note={projectName}>
          <Plate>
            <Share title="Undo steps" used={past.length} of={historyLimit} />
            <Share
              title="Library thumbnails"
              used={thumbnails}
              of={assetCatalog.length}
            />
            <PlateSection title="Project">
              <Facts
                facts={[
                  ['Elements', String(elements.length)],
                  ['Floors', String(building?.levels.length ?? 1)],
                ]}
              />
            </PlateSection>
          </Plate>
        </Result>
      }
    >
      <Section title="Undo and thumbnails">
        <div className="settings-two">
          <Preference name="historyLimit" />
          <Preference name="thumbnailMode" />
        </div>
        <Hint>
          More undo steps use more memory. Loading thumbnails as you scroll keeps large
          libraries responsive.
        </Hint>
      </Section>
    </Page>
  );
}
function Share({
  title,
  used,
  of,
}: {
  title: string;
  used: number;
  of: number;
}): ReactElement {
  return (
    <PlateSection title={title}>
      {used} of {of}
      <progress aria-label={title} value={used} max={of} />
    </PlateSection>
  );
}

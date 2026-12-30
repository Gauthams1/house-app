import type { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import { gridChanged } from '@house/editor-state';
import type { RootState } from '@house/editor-state';
import { useEditorDispatch, useLevelName, usePreferences } from '@house/editor-react';
import { Checkbox } from '@house/ui';
import { Preference } from '../fields/Preference';
import { Page } from '../layout/Page';
import { Result } from '../layout/Result';
import { Section } from '../layout/Section';
import { saySaved } from '../services/notice';
import { useSettingsServices } from '../services/SettingsServices';
export function CanvasPage(): ReactElement {
  const { draw, storageError } = useSettingsServices();
  const { projectName, textureRepeat, zoom } = usePreferences();
  const dispatch = useEditorDispatch();
  const grid = useSelector((state: RootState): boolean => state.ui.showGrid);
  return (
    <Page
      id="canvas"
      drawing
      result={
        <Result
          title={projectName}
          note={useLevelName()}
          left={`Grid ${grid ? 'on' : 'off'} · Texture repeat ${String(textureRepeat)} m`}
          right={`${String(Math.round(zoom * 100))}%`}
        >
          <div className="settings-picture" data-grid={grid}>
            {draw.canvas()}
          </div>
        </Result>
      }
    >
      <Section title="Canvas settings">
        <Preference name="zoom" />
        <Preference name="showLabels" />
        <label className="settings-check">
          <Checkbox
            checked={grid}
            onCheckedChange={(shown): void => {
              dispatch(gridChanged(shown));
              saySaved(storageError());
            }}
          />
          Show canvas grid
        </label>
        <Preference name="textureRepeat" />
      </Section>
    </Page>
  );
}

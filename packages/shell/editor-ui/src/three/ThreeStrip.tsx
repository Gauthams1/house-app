import type { ReactElement, RefObject } from 'react';
import { usePreferences, useWorkspace } from '@house/editor-react';
import { useContainerWidth } from '@house/panel-system';
import type { BuildingView } from '@house/scene';
import { ChoiceGroup } from '@house/ui';
import { DrawingStrip, StripButton } from '@house/workspace-shell';
import { useImageExport } from '../render-studio/useImageExport';
import { viewName } from './named-views';
import { threeHint } from './three-hint';
import type { ThreeScene } from './useThreeScene';
import type { SceneNews } from './useSceneNews';
type Mode = 'orbit' | 'move';
interface Props {
  /** Holds the picture. */
  host: RefObject<HTMLDivElement | null>;
  view: BuildingView;
  mode: Mode;
  setMode: (mode: Mode) => void;
  scene: ThreeScene;
  news: SceneNews;
  /** Opens and closes the render settings. */
  settings: ReactElement;
}
export function ThreeStrip(props: Props): ReactElement {
  const { host, view, mode, setMode, scene, news, settings } = props;
  const { readOnly } = useWorkspace();
  const { projectName } = usePreferences();
  const width = useContainerWidth(host);
  const image = useImageExport(scene.capture);
  const dragging = readOnly ? 'orbit' : mode;
  return (
    <DrawingStrip
      lead={<Dragging value={dragging} change={setMode} readOnly={readOnly} />}
      hint={threeHint({ ...news, mode: dragging, view, width, drawn: scene.running })}
    >
      <StripButton
        icon="fit"
        label="Fit view"
        words
        title="Fit view (F)"
        disabled={!scene.running}
        onClick={scene.fit}
      />
      {settings}
      <StripButton
        icon="export"
        label="Export image"
        words
        disabled={!scene.running || image.busy}
        onClick={(): void => {
          image.run(`${projectName}, ${viewName(view)}`);
        }}
      />
    </DrawingStrip>
  );
}
function Dragging({
  value,
  change,
  readOnly,
}: {
  value: Mode;
  change: (mode: Mode) => void;
  readOnly: boolean;
}): ReactElement {
  return (
    <div title={readOnly ? "You can't change this project" : undefined}>
      <ChoiceGroup
        label="Dragging"
        value={value}
        options={[
          { id: 'orbit', label: 'Orbit', title: 'Orbit view' },
          { id: 'move', label: 'Move', title: 'Move elements', disabled: readOnly },
        ]}
        change={change}
      />
    </div>
  );
}

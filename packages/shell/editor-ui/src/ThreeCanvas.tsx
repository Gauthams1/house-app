import { RenderStudio } from './render-studio/RenderStudio';
import { BuildingViewControls } from './BuildingViewControls';
import type { BuildingView } from './BuildingViewControls';
import { ThreeToolbar } from './ThreeToolbar';
import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useThreeState, useSceneActions } from './useThreeState';
import { useThreeScene } from './useThreeScene';
import { useViewKey } from '@house/plan-view';
export function ThreeCanvas({
  selected,
  select,
}: {
  selected: string;
  select: (id: string) => void;
}): ReactElement {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [buildingView, setBuildingView] = useState<BuildingView>('stacked');
  const [mode, setMode] = useState<'move' | 'orbit'>('move');
  const [message, setMessage] = useState(
    'Drag empty space to orbit · right-drag to pan · wheel to zoom · F fits view · ⌘Drag an object to move',
  );
  const state = useThreeState(selected, mode, buildingView);
  const actions = useSceneActions(select, setMessage);
  const runtime = useThreeScene(canvas, state, actions);
  useViewKey('f', runtime.fit);
  return (
    <section className="three-view" aria-label="3D design view">
      <ThreeToolbar mode={mode} setMode={setMode} fit={runtime.fit} />
      <BuildingViewControls value={buildingView} change={setBuildingView} />
      <RenderStudio view={buildingView} capture={runtime.capture}>
        {runtime.error ? (
          <p role="alert">{runtime.error}</p>
        ) : (
          <canvas
            ref={canvas}
            aria-label="Interactive 3D model. Drag empty space to orbit; F to fit the view; Command-drag an object to move."
          />
        )}
      </RenderStudio>
      <p className="three-status" role="status">
        {runtime.error || message}
      </p>
      <small>
        Cutaway walls · hosted door openings · local GLB models; missing models use
        measured proxies.
      </small>
    </section>
  );
}

import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { StripButton } from '@house/workspace-shell';
import { RenderPanel } from './render-studio/RenderPanel';
import { usePictureMoved, useTrayGuest } from './render-studio/render-panel-hooks';
import { ThreeStage } from './three/ThreeStage';
import { ThreeStrip } from './three/ThreeStrip';
import { useSceneNews } from './three/scene-news';
import { useThreeScene } from './three/useThreeScene';
import { useThreeState } from './three/useThreeState';
import { useViewChoice, useZoomKeys } from './three/views';
import { ViewRow } from './three/ViewRow';
import './three/three.css';
interface Props {
  selected: string;
  select: (id: string) => void;
}
/** The house in 3D: the picture, under it a row with eight views, then the strip. */
export function ThreeCanvas({ selected, select }: Props): ReactElement {
  const host = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'orbit' | 'move'>('orbit');
  const { project, view, plot, choose } = useViewChoice();
  const news = useSceneNews(select);
  const state = useThreeState({ selected, mode, buildingView: view });
  const scene = useThreeScene({ host, project, state, actions: news.actions });
  const [settings, trigger] = useTrayGuest('Render settings');
  usePictureMoved(scene.moved);
  useZoomKeys(scene.zoom);
  return (
    <section className="three" aria-label="3D design view">
      <ThreeStage host={host} state={state} scene={scene} />
      {settings.place &&
        createPortal(
          <RenderPanel
            view={view}
            host={host}
            live={scene.live}
            close={settings.close}
          />,
          settings.place,
        )}
      <ViewRow value={view} plot={plot} change={choose} fit={scene.fit} />
      <ThreeStrip
        {...{ host, view, mode, setMode, scene, news }}
        settings={
          <StripButton
            icon="render"
            label="Render settings"
            words
            ref={trigger}
            aria-pressed={settings.open}
            aria-controls={settings.open ? 'render-settings' : undefined}
            onClick={settings.toggle}
          />
        }
      />
    </section>
  );
}

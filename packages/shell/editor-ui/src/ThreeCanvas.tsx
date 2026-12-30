import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { RenderPanel } from './render-studio/RenderPanel';
import type { Notice } from './render-studio/useImageExport';
import { ThreeStage } from './three/ThreeStage';
import { ThreeStrip } from './three/ThreeStrip';
import { useOverlayPanel } from './three/useOverlayPanel';
import { usePassing } from './three/usePassing';
import { useSceneNews } from './three/useSceneNews';
import { useThreeScene } from './three/useThreeScene';
import { useThreeState } from './three/useThreeState';
import { useViewChoice } from './three/useViewChoice';
import { ViewRow } from './three/ViewRow';
import './three/three.css';
interface Props {
  selected: string;
  select: (id: string) => void;
}
const silence: Notice = { text: '' };
/** The house in 3D: the picture, under it a row with eight views, then the strip. */
export function ThreeCanvas({ selected, select }: Props): ReactElement {
  const host = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'orbit' | 'move'>('orbit');
  const [notice, say] = usePassing(silence, 6000);
  const { project, view, plot, choose } = useViewChoice();
  const news = useSceneNews(select);
  const state = useThreeState({ selected, mode, buildingView: view });
  const scene = useThreeScene({ host, project, state, actions: news.actions });
  const [settings, trigger] = useOverlayPanel();
  return (
    <section className="three" aria-label="3D design view">
      <ThreeStage host={host} state={state} scene={scene} notice={notice}>
        {settings.open && (
          <RenderPanel view={view} host={host} live={scene.live} close={settings.close} />
        )}
      </ThreeStage>
      <ViewRow value={view} plot={plot} change={choose} fit={scene.fit} />
      <ThreeStrip
        {...{ host, view, mode, setMode, scene, news, say }}
        settings={
          <Button
            variant="ghost"
            ref={trigger}
            aria-pressed={settings.open}
            aria-controls={settings.open ? 'render-settings' : undefined}
            onClick={settings.toggle}
          >
            Render settings
          </Button>
        }
      />
    </section>
  );
}

import type { ReactElement, ReactNode, RefObject } from 'react';
import { usePreferences, useEditorDispatch } from '@house/editor-react';
import { preferencesChanged } from '@house/editor-state';
import type { SpatialViewState } from '@house/scene';
import type { Notice } from '../render-studio/useImageExport';
import { ThreeEmpty, ThreeFault } from './ThreeMessage';
import type { ThreeScene } from './useThreeScene';
interface Props {
  host: RefObject<HTMLDivElement | null>;
  state: SpatialViewState;
  scene: ThreeScene;
  notice: Notice;
  /** Lies over the picture. */
  children: ReactNode;
}
/** The picture, or why there is none, and what lies over it. */
export function ThreeStage(props: Props): ReactElement {
  const { host, state, scene, notice, children } = props;
  const empty = emptiness(state);
  return (
    <div className="three-stage">
      <div className="three-host" ref={host} hidden={!scene.running} />
      {scene.fault ? (
        <Problem fault={scene.fault} retry={scene.retry} />
      ) : (
        empty && <ThreeEmpty part={empty} />
      )}
      {children}
      <p
        className="three-notice"
        role={notice.error ? 'alert' : 'status'}
        data-shown={notice.text !== ''}
      >
        {notice.text}
      </p>
    </div>
  );
}
function Problem({
  fault,
  retry,
}: {
  fault: NonNullable<ThreeScene['fault']>;
  retry: () => void;
}): ReactElement {
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  return (
    <ThreeFault
      fault={fault}
      retry={retry}
      simplify={(): void => {
        const render = { ...preferences.render, quality: 'edit' as const };
        dispatch(preferencesChanged({ ...preferences, render }));
        retry();
      }}
    />
  );
}
/** What is missing for a picture: any element at all, or anything on this floor. */
export function emptiness({
  elements,
  building,
  activeLevel,
  buildingView,
}: SpatialViewState): 'house' | 'floor' | undefined {
  if (elements.length === 0) return 'house';
  if (!building || (buildingView !== 'interior' && buildingView !== 'active'))
    return undefined;
  return elements.some((e) => (e.levelId ?? 'G') === activeLevel) ? undefined : 'floor';
}

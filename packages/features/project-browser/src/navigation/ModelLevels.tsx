import { FloorSelect } from '@house/ui';
import type { ReactElement } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
export function ModelLevels(): ReactElement {
  const state = useWorkspace();
  const dispatch = useEditorDispatch();
  return (
    <section className="house-model-levels">
      <h3>House & plot</h3>
      {state.building ? (
        <>
          <p>
            {state.building.plot.width.toFixed(1)} ×{' '}
            {state.building.plot.depth.toFixed(1)} m plot
          </p>
          <FloorSelect
            label="Active floor"
            levels={[...state.building.levels].sort((a, b) => a.elevation - b.elevation)}
            value={state.activeLevel}
            change={(id): void => {
              dispatch(activeLevelChanged(id));
            }}
          />
        </>
      ) : (
        <p>Single-floor plan. Set up plot and floors in Build.</p>
      )}
    </section>
  );
}

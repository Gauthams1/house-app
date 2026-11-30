import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { useWorkspace } from '@house/editor-react';
import { drawingSvg } from './export-project';
export function DrawingPreview(): ReactElement {
  const p = usePreferences();
  const state = useWorkspace();
  const svg = drawingSvg(
    {
      version: 1,
      name: p.projectName,
      elements: state.elements.filter(
        (e): boolean => !state.building || (e.levelId ?? 'G') === state.activeLevel,
      ),
      building: state.building,
    },
    p,
  );
  return (
    <div className="drawing-preview">
      <small>
        {p.sheet} · 1:{p.scale} · schematic draft
      </small>
      <img
        src={`data:image/svg+xml,${encodeURIComponent(svg)}`}
        alt={`${p.projectName} ${p.sheet} drawing preview at 1:${p.scale}`}
      />
    </div>
  );
}

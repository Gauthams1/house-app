import { useId } from 'react';
import type { ReactElement } from 'react';
import type { ProjectFile } from '@house/project-model';
import { useVisibleWorkspace } from '@house/editor-react';
import { usePreferences } from '@house/editor-react';
import { planBounds, planScale, planTransform } from './plan-bounds';
import { planOrder } from './plan-order';
import { MaterialPatterns } from './MaterialPatterns';
import { ElementShape, ElementLabel } from './ElementShape';
import { PlanDimensions } from './PlanDimensions';
export function PlanSnapshot({ file }: { file?: ProjectFile } = {}): ReactElement {
  const state = useVisibleWorkspace();
  const elements = file
    ? file.elements.filter((e): boolean => !file.building || (e.levelId ?? 'G') === 'G')
    : state.elements;
  const bounds = planBounds(elements);
  const prefix = useId();
  const p = usePreferences();
  return (
    <svg
      className="plan plan-snapshot"
      viewBox="0 0 800 580"
      role="img"
      aria-label={`${file?.name ?? p.projectName} ground floor preview`}
    >
      <MaterialPatterns prefix={prefix} />
      <g transform={planTransform(bounds, 1)}>
        {planOrder(elements).map((e): ReactElement => (
          <g
            className={`plan-element ${e.kind}`}
            key={e.id}
            transform={`translate(${String(e.x * 50)} ${String(e.y * 50)}) rotate(${String(e.rotation)})`}
          >
            <ElementShape element={e} prefix={prefix} />
            {p.showLabels && e.kind === 'room' && <ElementLabel element={e} />}
          </g>
        ))}
        <PlanDimensions bounds={bounds} scale={planScale(bounds, 1)} />
      </g>
    </svg>
  );
}

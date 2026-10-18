import { PlanExplicitWall } from './PlanExplicitWall';
import { CirculationShape } from './CirculationShape';
import { planDoorPath } from '@house/project-model';
import { usePreferences } from '@house/editor-react';
import { areaLabel } from '@house/editor-react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
export function ElementShape({
  element: e,
  prefix = '',
}: {
  element: Element;
  prefix?: string;
}): ReactElement {
  if (e.architecture?.type === 'wall') return <PlanExplicitWall wall={e} />;
  if (e.kind === 'void') return <VoidShape element={e} />;
  if (e.circulation) return <CirculationShape element={e} />;
  if (e.kind === 'window') return <rect x={-3} y={0} width={6} height={e.width * 50} />;
  return e.kind === 'door' ? (
    <path d={planDoorPath(e.width, e.opening)} />
  ) : (
    <rect
      x={shapeOffset(e).x}
      y={shapeOffset(e).y}
      width={e.width * 50}
      height={e.depth * 50}
      style={{
        fill: floorFill(e, prefix),
      }}
    />
  );
}
export function ElementLabel({ element: e }: { element: Element }): ReactElement {
  const p = usePreferences();
  const x = e.kind === 'room' ? e.width * 25 : 0;
  const y = e.kind === 'room' ? e.depth * 25 : -12;
  return (
    <>
      <text x={x} y={y} textAnchor="middle">
        {e.name}
      </text>
      <text
        className="plan-id"
        x={x}
        y={y + (e.kind === 'room' ? 18 : -14)}
        textAnchor="middle"
      >
        {e.id}
        {e.kind === 'room' ? ` · ${areaLabel(e.width * e.depth, p)}` : ''}
      </text>
    </>
  );
}

function floorFill(e: Element, prefix: string): string | undefined {
  return e.kind === 'room' && e.material !== 'stone'
    ? `url(#${prefix}${e.material})`
    : undefined;
}

function VoidShape({ element: e }: { element: Element }): ReactElement {
  return (
    <rect
      width={e.width * 50}
      height={e.depth * 50}
      style={{ fill: 'var(--canvas)', strokeDasharray: '8 5' }}
    />
  );
}

function shapeOffset(e: Element): { x: number; y: number } {
  return e.kind === 'furniture' ? { x: -e.width * 25, y: -e.depth * 25 } : { x: 0, y: 0 };
}

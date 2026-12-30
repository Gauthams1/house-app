import { PlanExplicitWall } from './PlanExplicitWall';
import { CirculationShape } from './CirculationShape';
import { planDoorPath } from '@house/project-model';
import { usePreferences } from '@house/editor-react';
import { areaLabel } from '@house/editor-react';
import type { ReactElement } from 'react';
import type { Element, ElementKind } from '@house/editor-state';
import type { Preferences } from '@house/project-model';
type ShapeRenderer = (e: Element, prefix: string) => ReactElement;

function withCirculation(shape: ShapeRenderer): ShapeRenderer {
  return (e, prefix): ReactElement =>
    e.circulation ? <CirculationShape element={e} /> : shape(e, prefix);
}

function boxShape(e: Element, prefix: string): ReactElement {
  return (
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

const shapeByKind: Record<ElementKind, ShapeRenderer> = {
  room: withCirculation(boxShape),
  furniture: withCirculation(boxShape),
  stair: withCirculation(boxShape),
  ramp: withCirculation(boxShape),
  component: withCirculation(boxShape),
  void: (e): ReactElement => <VoidShape element={e} />,
  window: withCirculation((e): ReactElement => (
    <>
      <HitArea path={`M0 0V${String(e.width * 50)}`} />
      <rect x={-3} y={0} width={6} height={e.width * 50} />
    </>
  )),
  door: withCirculation((e): ReactElement => (
    <>
      <HitArea path={planDoorPath(e.width, e.opening)} />
      <path d={planDoorPath(e.width, e.opening)} />
    </>
  )),
};

/** Thin linework needs an invisible target; its width stays constant on screen. */
function HitArea({ path }: { path: string }): ReactElement {
  return (
    <path
      d={path}
      vectorEffect="non-scaling-stroke"
      style={{
        fill: 'transparent',
        stroke: 'transparent',
        strokeWidth: 16,
        pointerEvents: 'all',
      }}
    />
  );
}

export function ElementShape({
  element: e,
  prefix = '',
}: {
  element: Element;
  prefix?: string;
}): ReactElement {
  if (e.architecture?.type === 'wall') return <PlanExplicitWall wall={e} />;
  return shapeByKind[e.kind](e, prefix);
}
interface LabelLayout {
  x: number;
  y: number;
  idDy: number;
  idSuffix: string;
}
type LabelPlacement = (e: Element, p: Preferences) => LabelLayout;

const roomLabel: LabelPlacement = (e, p) => ({
  x: e.width * 25,
  y: e.depth * 25,
  idDy: 18,
  idSuffix: ` · ${areaLabel(e.width * e.depth, p)}`,
});
const hostedLabel: LabelPlacement = () => ({ x: 0, y: -12, idDy: -14, idSuffix: '' });

const labelByKind: Record<ElementKind, LabelPlacement> = {
  room: roomLabel,
  furniture: hostedLabel,
  stair: hostedLabel,
  ramp: hostedLabel,
  component: hostedLabel,
  void: hostedLabel,
  window: hostedLabel,
  door: hostedLabel,
};

export function ElementLabel({ element: e }: { element: Element }): ReactElement {
  const { x, y, idDy, idSuffix } = labelByKind[e.kind](e, usePreferences());
  return (
    <>
      <text x={x} y={y} textAnchor="middle">
        {e.name}
      </text>
      <text className="plan-id" x={x} y={y + idDy} textAnchor="middle">
        {e.id}
        {idSuffix}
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

import { Children, Fragment, isValidElement } from 'react';
import type { ReactNode } from 'react';
import { expect, it } from 'vitest';
import { RoomAccess } from '@house/building-controls';
import type { Element, ElementKind } from '@house/editor-state';
import { ArchitectureFields } from '../common/ArchitectureFields';
import { CirculationFields } from '../circulation/CirculationFields';
import { WallFinishFields } from '../finishes/WallFinishFields';
import { OpeningFields } from '../openings/OpeningFields';
import { SpatialElementDetails } from './SpatialElementDetails';

const leaves = new Set<unknown>([
  ArchitectureFields,
  CirculationFields,
  OpeningFields,
  RoomAccess,
  WallFinishFields,
]);
type Pure = (props: unknown) => ReactNode;

// Expands the pure wrapper components down to the real field components, no DOM needed.
function leafTypes(node: ReactNode): unknown[] {
  if (!isValidElement<{ children?: ReactNode }>(node)) return [];
  if (leaves.has(node.type)) return [node.type];
  if (node.type === Fragment)
    return Children.toArray(node.props.children).flatMap(leafTypes);
  return leafTypes((node.type as Pure)(node.props));
}

function element(kind: ElementKind, extra: Partial<Element> = {}): Element {
  return {
    id: 'X1',
    name: 'X',
    kind,
    x: 0,
    y: 0,
    width: 1,
    depth: 1,
    rotation: 0,
    material: 'stone',
    ...extra,
  };
}
const bodyOf = (e: Element): unknown[] =>
  leafTypes(SpatialElementDetails({ element: e }));
const circulation = { from: 'G', to: 'L1', landing: 1 };

it.each<[ElementKind, unknown[]]>([
  ['component', [ArchitectureFields]],
  ['void', [ArchitectureFields]],
  ['room', [RoomAccess, WallFinishFields]],
  ['door', [OpeningFields]],
  ['window', [OpeningFields]],
  ['stair', [CirculationFields]],
  ['ramp', [CirculationFields]],
  ['furniture', [CirculationFields]],
])('renders the expected body for a %s', (kind, expected) => {
  expect(bodyOf(element(kind))).toEqual(expected);
});

it.each<ElementKind>(['door', 'window'])(
  'prefers circulation fields over opening fields for a %s that has circulation',
  (kind) => {
    expect(bodyOf(element(kind, { circulation }))).toEqual([CirculationFields]);
  },
);

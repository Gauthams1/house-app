import { expect, it } from 'vitest';
import { Mesh } from 'three';
import type { Element } from '@house/editor-state';
import { objectMesh } from './meshes/object-mesh';
import { proxyOnly } from './proxy-kind';
import { disposeObject } from './dispose';
it.each(['BED', 'CABINET', 'VANITY', 'KITCHEN'])(
  'places %s as editable detailed geometry instead of a box proxy',
  (type) => {
    const element: Element = {
      id: 'F',
      name: type,
      assetId: `BUILTIN-${type}`,
      kind: 'furniture',
      x: 2,
      y: 2,
      width: 1.8,
      depth: 2.1,
      height: 0.8,
      rotation: 0,
      material: 'timber',
    };
    expect(element.kind).toBe('furniture');
    expect(proxyOnly(element)).toBe(false);
    const group = objectMesh(element, false);
    expect(group.children.length).toBeGreaterThan(5);
    expect(group.children.every((child) => child instanceof Mesh)).toBe(true);
    expect(group.position.x).toBe(element.x);
    disposeObject(group);
  },
);

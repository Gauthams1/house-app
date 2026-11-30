import { BoxGeometry, Mesh } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { componentMaterial } from '../surfaces/component-material';
export function gateMesh(e: Element, group: Group, selected: boolean): Group {
  const h = e.height ?? 1.5,
    t = Math.min(0.06, e.width / 8, h / 8);
  const longX = e.width >= e.depth,
    span = Math.max(e.width, e.depth);
  const count = Math.min(48, Math.max(2, Math.ceil(span / 0.16)));
  const add = (u: number, v: number, w: number, height: number): void => {
    const size: [number, number, number] = longX
      ? [w, height, e.depth]
      : [e.width, height, w];
    const mesh = new Mesh(new BoxGeometry(...size), componentMaterial(e, selected));
    mesh.position.set(
      longX ? u + w / 2 : e.width / 2,
      v + height / 2,
      longX ? e.depth / 2 : u + w / 2,
    );
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  add(0, 0, span, t);
  add(0, h - t, span, t);
  for (let i = 0; i <= count; i += 1) add(((span - t) * i) / count, t, t, h - 2 * t);
  return group;
}

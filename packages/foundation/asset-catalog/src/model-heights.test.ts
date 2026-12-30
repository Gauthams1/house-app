import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { assetCatalog } from './asset-catalog';
import { modelHeight, modelHeights } from './model-heights';
type Vector = [x: number, y: number, z: number];
interface Node {
  mesh?: number;
  children?: number[];
  matrix?: number[];
  translation?: Vector;
  rotation?: [...Vector, w: number];
  scale?: Vector;
}
interface Model {
  scene?: number;
  scenes: { nodes: number[] }[];
  nodes: Node[];
  meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  accessors: { min: Vector; max: Vector }[];
}
/** Reads the description at the front of a GLB, without its mesh data. */
function readModel(path: string): Model {
  const local = `../../../shell/editor-ui/public/${path.replace('./', '')}`;
  const file = readFileSync(new URL(local, import.meta.url));
  return JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString()) as Model;
}
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const add = (a: Vector, b: Vector, by = 1): Vector => [
  a[0] + b[0] * by,
  a[1] + b[1] * by,
  a[2] + b[2] * by,
];
function place(node: Node, p: Vector): Vector {
  if (node.matrix) {
    const m = node.matrix;
    const row = (i: number): number =>
      (m[i] ?? 0) * p[0] +
      (m[i + 4] ?? 0) * p[1] +
      (m[i + 8] ?? 0) * p[2] +
      (m[i + 12] ?? 0);
    return [row(0), row(1), row(2)];
  }
  const { scale = [1, 1, 1], rotation = [0, 0, 0, 1], translation = [0, 0, 0] } = node;
  const [x, y, z, w] = rotation;
  const sized: Vector = [p[0] * scale[0], p[1] * scale[1], p[2] * scale[2]];
  const turn = add(cross([x, y, z], sized), sized, w);
  return add(add(sized, cross([x, y, z], turn), 2), translation);
}
/** Bit by bit, the numbers 0 to 7 name the eight corners of a box. */
function cornersOf({ min, max }: { min: Vector; max: Vector }): Vector[] {
  return [0, 1, 2, 3, 4, 5, 6, 7].map((corner) => [
    corner & 1 ? max[0] : min[0],
    corner & 2 ? max[1] : min[1],
    corner & 4 ? max[2] : min[2],
  ]);
}
/** Corners of all meshes below a node, in the space the node stands in. */
function cornersBelow(model: Model, index: number): Vector[] {
  const node = model.nodes[index] ?? {};
  const own = (model.meshes[node.mesh ?? -1]?.primitives ?? [])
    .map(({ attributes }) => model.accessors[attributes.POSITION])
    .flatMap((box) => (box ? cornersOf(box) : []));
  const below = (node.children ?? []).flatMap((child) => cornersBelow(model, child));
  return [...own, ...below].map((p) => place(node, p));
}
function sizeOf(model: Model): Vector {
  const roots = model.scenes[model.scene ?? 0]?.nodes ?? [];
  const corners = roots.flatMap((root) => cornersBelow(model, root));
  const along = (axis: 0 | 1 | 2): number => {
    const values = corners.map((p) => p[axis]);
    return Math.max(...values) - Math.min(...values);
  };
  return [along(0), along(1), along(2)];
}
const models = assetCatalog.flatMap((a) => (a.model ? [{ ...a, model: a.model }] : []));

it('knows the height of every bundled model', () => {
  expect(Object.keys(modelHeights).sort()).toEqual(models.map((a) => a.id).sort());
});
it.each(models.map((a) => [a.id, a] as const))(
  'has the height of %s from its file',
  (id, a) => {
    const [width, height] = sizeOf(readModel(a.model));
    expect(modelHeights[id]).toBeCloseTo((height * a.width) / width, 2);
  },
);
it('scales the height with the width, as the 3D view does', () => {
  expect(modelHeight('LAND-SAGUARO-001', 2.11 / 2)).toBeCloseTo(5.53 / 2);
  expect(modelHeight('BUILTIN-BED', 1.8)).toBeUndefined();
  expect(modelHeight(undefined, 1)).toBeUndefined();
});

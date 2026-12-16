import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import type { Material } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { metreBoxUV } from '../surfaces/surface-uv';

// Each sample gives the inward distance from the outer edge and half-depth.
// Sweep a symmetric section around the opening with mitred corners.
type Section = [inset: number, depth: number];
type Point = [number, number, number];
interface Frame {
  width: number;
  height: number;
  openBottom?: boolean;
}

function corners(frame: Frame, [inset, x]: Section): [Point, Point, Point, Point] {
  const z = frame.width / 2 - inset,
    y = frame.height - inset,
    bottom = frame.openBottom ? 0 : inset;
  return [
    [x, bottom, -z],
    [x, y, -z],
    [x, y, z],
    [x, bottom, z],
  ];
}

function strip(out: number[], frame: Frame, a: Section, b: Section): void {
  const [p, q, r, s] = corners(frame, a),
    [u, v, w, t] = corners(frame, b);
  out.push(...p, ...q, ...v, ...u, ...q, ...r, ...w, ...v, ...r, ...s, ...t, ...w);
  if (!frame.openBottom) out.push(...s, ...p, ...u, ...t);
}

export function moulding(frame: Frame, section: Section[]): BufferGeometry {
  const path = [
      ...section,
      ...section
        .slice()
        .reverse()
        .map(([i, x]): Section => [i, -x]),
    ],
    vertices: number[] = [],
    geometry = new BufferGeometry();
  path.forEach((point, i) => {
    strip(vertices, frame, point, path[(i + 1) % path.length] ?? point);
  });
  const indices: number[] = [];
  for (let i = 0; i < vertices.length / 3; i += 4)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute(
    'uv',
    new Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2),
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function joinery(parts: BufferGeometry[], material: Material): Mesh {
  const geometry = parts.length === 1 && parts[0] ? parts[0] : mergeGeometries(parts);
  for (const part of parts) if (part !== geometry) part.dispose();
  metreBoxUV(geometry);
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

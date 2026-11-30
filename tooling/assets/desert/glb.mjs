import { Buffer } from 'node:buffer';
import { computeNormals } from './mesh.mjs';

const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;

function pad(buf, byte) {
  return Buffer.concat([buf, Buffer.alloc((4 - (buf.length % 4)) % 4, byte)]);
}
function bounds(pos) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  pos.forEach((v, i) => {
    lo[i % 3] = Math.min(lo[i % 3], v);
    hi[i % 3] = Math.max(hi[i % 3], v);
  });
  return { min: lo, max: hi };
}
function chunks(mesh) {
  const f32 = (a) => Buffer.from(new Float32Array(a).buffer);
  return [
    f32(mesh.pos),
    f32(computeNormals(mesh)),
    f32(mesh.col),
    Buffer.from(new Uint32Array(mesh.idx).buffer),
  ];
}
function views(buffers) {
  let offset = 0;
  return buffers.map((b, i) => {
    const view = { buffer: 0, byteOffset: offset, byteLength: b.length };
    offset += b.length;
    return { ...view, target: i === 3 ? 34963 : 34962 };
  });
}
function accessors(mesh) {
  const count = mesh.pos.length / 3;
  const vec = (bufferView, extra) => ({
    bufferView,
    componentType: 5126,
    count,
    type: 'VEC3',
    ...extra,
  });
  return [
    vec(0, bounds(mesh.pos)),
    vec(1),
    vec(2),
    { bufferView: 3, componentType: 5125, count: mesh.idx.length, type: 'SCALAR' },
  ];
}
function material(meta) {
  return {
    name: meta.name,
    doubleSided: meta.doubleSided === true,
    pbrMetallicRoughness: {
      baseColorFactor: [1, 1, 1, 1],
      metallicFactor: 0,
      roughnessFactor: meta.roughness,
    },
  };
}
function gltfJson(mesh, buffers, meta) {
  const attributes = { POSITION: 0, NORMAL: 1, COLOR_0: 2 };
  return {
    asset: {
      version: '2.0',
      generator: 'house desert-plant generator',
      extras: meta.extras,
    },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: meta.name }],
    meshes: [{ name: meta.name, primitives: [{ attributes, indices: 3, material: 0 }] }],
    materials: [material(meta)],
    buffers: [{ byteLength: buffers.reduce((n, b) => n + b.length, 0) }],
    bufferViews: views(buffers),
    accessors: accessors(mesh),
  };
}
function chunkHeader(length, type) {
  const h = Buffer.alloc(8);
  h.writeUInt32LE(length, 0);
  h.writeUInt32LE(type, 4);
  return h;
}
/** Encode one vertex-coloured PBR mesh as a binary glTF 2.0 file. */
export function encodeGlb(mesh, meta) {
  const buffers = chunks(mesh);
  const json = pad(Buffer.from(JSON.stringify(gltfJson(mesh, buffers, meta))), 0x20);
  const bin = pad(Buffer.concat(buffers), 0);
  const head = Buffer.alloc(12);
  head.write('glTF', 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
  return Buffer.concat([
    head,
    chunkHeader(json.length, JSON_CHUNK),
    json,
    chunkHeader(bin.length, BIN_CHUNK),
    bin,
  ]);
}

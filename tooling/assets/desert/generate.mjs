import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { buildAgave } from './agave.mjs';
import { buildBarrel } from './barrel.mjs';
import { encodeGlb } from './glb.mjs';
import { buildGrass } from './grass.mjs';
import { buildOcotillo } from './ocotillo.mjs';
import { buildPaloVerde } from './paloverde.mjs';
import { buildRock } from './rock.mjs';
import { buildSaguaro } from './saguaro.mjs';
import { buildYucca } from './yucca.mjs';

const OUT = process.argv[2];
const kit = [
  {
    id: 'LAND-SAGUARO-001',
    ship: 'hero',
    name: 'Saguaro',
    build: (o) => buildSaguaro({ seed: 11, height: 5.6, ...o }),
    roughness: 0.78,
  },
  {
    id: 'LAND-BARREL-001',
    ship: 'hero',
    name: 'Golden barrel cactus',
    build: buildBarrel,
    roughness: 0.7,
  },
  {
    id: 'LAND-AGAVE-001',
    ship: 'hero',
    name: 'Blue agave',
    build: buildAgave,
    roughness: 0.55,
    doubleSided: true,
  },
  {
    id: 'LAND-YUCCA-001',
    ship: 'hero',
    name: 'Mojave yucca',
    build: buildYucca,
    roughness: 0.6,
  },
  {
    id: 'LAND-OCOTILLO-001',
    ship: 'hero',
    name: 'Ocotillo',
    build: buildOcotillo,
    roughness: 0.75,
  },
  {
    id: 'LAND-PALOVERDE-001',
    ship: 'hero',
    name: 'Blue palo verde',
    build: buildPaloVerde,
    roughness: 0.8,
  },
  {
    id: 'LAND-GRASS-001',
    ship: 'hero',
    name: 'Deer grass',
    build: buildGrass,
    roughness: 0.7,
  },
  {
    id: 'LAND-ROCK-001',
    ship: 'hero',
    name: 'Desert boulder',
    build: () => buildRock({ seed: 21, scale: [0.62, 0.45, 0.5], flat: 0.35 }),
    roughness: 0.92,
  },
  {
    id: 'LAND-ROCK-002',
    ship: 'hero',
    name: 'Granite cobble',
    build: () => buildRock({ seed: 34, scale: [0.3, 0.2, 0.26], flat: 0.3 }),
    roughness: 0.9,
  },
  {
    id: 'LAND-ROCK-003',
    ship: 'hero',
    name: 'Tall desert outcrop',
    build: () => buildRock({ seed: 57, scale: [0.55, 0.95, 0.45], flat: 0.25 }),
    roughness: 0.94,
  },
];
function footprint(mesh) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  mesh.pos.forEach((v, i) => {
    lo[i % 3] = Math.min(lo[i % 3], v);
    hi[i % 3] = Math.max(hi[i % 3], v);
  });
  const size = hi.map((v, i) => Math.round((v - lo[i]) * 100) / 100);
  return { width: size[0], height: size[1], depth: size[2] };
}
function write(asset) {
  const mesh = asset.build({ lod: asset.ship === 'lod' });
  const dir = join(OUT, asset.id);
  mkdirSync(dir, { recursive: true });
  const extras = { license: 'Project owned', source: 'House procedural generator' };
  const meta = {
    name: asset.name,
    roughness: asset.roughness,
    doubleSided: asset.doubleSided,
    extras,
  };
  writeFileSync(join(dir, 'model.glb'), encodeGlb(mesh, meta));
  const info = {
    id: asset.id,
    name: asset.name,
    detail: asset.ship,
    ...footprint(mesh),
    triangles: mesh.idx.length / 3,
  };
  process.stdout.write(`${JSON.stringify(info)}\n`);
}
kit.forEach(write);

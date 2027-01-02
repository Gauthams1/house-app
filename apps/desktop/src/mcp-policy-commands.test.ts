import { afterEach, expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import type { ProjectFile, BuildingCommand, ModelElement } from '@house/project-model';
import { defaultMcpPolicy } from '@house/desktop-bridge';
import { installMcpPolicy } from './mcp-policy-state';
import { assertCommandPermission } from './mcp-command-access';
import { namedWriteRequest } from './mcp-write-tools';
const file: ProjectFile = {
  version: 1,
  name: 'Policy model',
  building: defaultBuilding(),
  elements: [],
};
afterEach(() => {
  installMcpPolicy(defaultMcpPolicy());
});
it('blocks level writes through canonical, normalized alias and mixed batches before any mutation', () => {
  const p = defaultMcpPolicy();
  p.scopes.levels.write = false;
  installMcpPolicy(p);
  const request = namedWriteRequest('house_add_level', {
    revision: 1,
    kind: 'upper',
  }) as { command: BuildingCommand };
  expect(() => assertCommandPermission(request.command, file)).toThrow('levels');
  expect(() =>
    assertCommandPermission(
      {
        type: 'batch',
        commands: [
          { type: 'plot', plot: { ...defaultBuilding().plot, north: 10 } },
          { type: 'level-add', kind: 'upper' },
        ],
      },
      file,
    ),
  ).toThrow('levels');
  expect(file.building?.plot.north).toBe(0);
  expect(file.building?.levels).toHaveLength(1);
});
it('blocks indirect dependent writes when a permitted level-copy operation copies rooms', () => {
  const p = defaultMcpPolicy();
  p.scopes.spaces.write = false;
  installMcpPolicy(p);
  expect(() =>
    assertCommandPermission(
      { type: 'level-copy', id: 'G' },
      { ...file, elements: [room()] },
    ),
  ).toThrow('spaces');
  expect(file.elements).toHaveLength(0);
});
it('checks actual element kinds, finish edits and operation types even for no-ops', () => {
  const p = defaultMcpPolicy();
  p.scopes.materials.write = false;
  p.scopes.openings.write = false;
  installMcpPolicy(p);
  const a = room(),
    door: ModelElement = { ...a, id: 'D', kind: 'door', width: 0.9, depth: 0.1 };
  expect(() =>
    assertCommandPermission(
      { type: 'element', element: { ...a, material: 'stone' } },
      { ...file, elements: [a] },
    ),
  ).toThrow('materials');
  expect(() =>
    assertCommandPermission(
      { type: 'element', element: { ...door, name: 'Renamed door' } },
      { ...file, elements: [door] },
    ),
  ).toThrow('openings');
});
it('denies an explicitly forbidden operation even when it would be a no-op', () => {
  const q = defaultMcpPolicy();
  q.scopes.levels.write = false;
  installMcpPolicy(q);
  const level = defaultBuilding().levels[0];
  if (!level) throw new Error('Missing fixture level');
  expect(() => assertCommandPermission({ type: 'level-edit', level }, file)).toThrow(
    'levels',
  );
});
function room(): ModelElement {
  return {
    id: 'R',
    name: 'Room',
    kind: 'room',
    levelId: 'G',
    x: 3,
    y: 3,
    width: 3,
    depth: 3,
    rotation: 0,
    material: 'wood',
  };
}

it.each([
  ['assets', { type: 'asset', assetId: 'CAR-glc', levelId: 'G' }],
  ['building', { type: 'room', levelId: 'G' }],
  ['levels', { type: 'circulation', kind: 'stair', from: 'G', to: 'L1' }],
] as const)(
  'requires %s read access before consulting referenced private data',
  (scope, command) => {
    const p = defaultMcpPolicy();
    p.scopes[scope].read = false;
    installMcpPolicy(p);
    expect(() => assertCommandPermission(command, file)).toThrow(
      `read access denied for command targets/dependencies: ${scope}`,
    );
  },
);
it('requires Read access to an unchanged attachment host as well as writes to the child', () => {
  const p = defaultMcpPolicy();
  p.scopes.spaces.read = false;
  installMcpPolicy(p);
  const child: ModelElement = {
    ...room(),
    id: 'F',
    kind: 'furniture',
    width: 1,
    depth: 1,
  };
  expect(() =>
    assertCommandPermission(
      { type: 'attach', id: 'F', hostId: 'R', frame: 'origin' },
      { ...file, elements: [room(), child] },
    ),
  ).toThrow('spaces');
});

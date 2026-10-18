import { expect, it } from 'vitest';
import {
  applyBuildingCommand,
  buildingRequestSchema,
  defaultBuilding,
} from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { readToolResult } from './mcp-read-results';
const file: ProjectFile = {
  version: 1,
  name: 'Relationships',
  building: defaultBuilding(),
  elements: [
    {
      id: 'host',
      name: 'Host',
      kind: 'furniture',
      x: 3,
      y: 3,
      width: 2,
      depth: 2,
      rotation: 0,
      material: 'wood',
      levelId: 'G',
    },
    {
      id: 'child',
      name: 'Child',
      kind: 'furniture',
      x: 4,
      y: 4,
      width: 1,
      depth: 1,
      rotation: 0,
      material: 'wood',
      levelId: 'G',
    },
  ],
};
it('exposes attach/detach through the existing validated MCP command contract', () => {
  const request = buildingRequestSchema.parse({
    revision: 1,
    command: { type: 'attach', id: 'child', hostId: 'host', frame: 'origin' },
  });
  const next = applyBuildingCommand(file, request.command);
  const result = readToolResult('house_get_relationships', { id: 'host' }, next, 2);
  expect(result).toHaveProperty(
    'structuredContent.data.items',
    expect.arrayContaining([
      {
        source: 'child',
        kind: 'attached-to',
        target: 'host',
        detail: 'origin',
      },
    ]),
  );
  expect(result).toHaveProperty('structuredContent.revision', 2);
  expect(file.elements[1]?.attachment).toBeUndefined();
});
it('rejects extra placement properties and missing active projects', () => {
  expect(
    buildingRequestSchema.safeParse({
      revision: 1,
      command: {
        type: 'attach',
        id: 'child',
        hostId: 'host',
        frame: 'origin',
        bypass: true,
      },
    }).success,
  ).toBe(false);
  expect(readToolResult('house_get_relationships', {}, undefined, 1)).toHaveProperty(
    'isError',
    true,
  );
});

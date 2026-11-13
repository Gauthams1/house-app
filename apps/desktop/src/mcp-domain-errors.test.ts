import { expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
import { assertCommandPermission } from './mcp-command-access';
import { ToolError } from './mcp-errors';
const file: ProjectFile = {
  version: 1,
  name: 'Fixture',
  building: defaultBuilding(),
  elements: [],
};
const bare: ProjectFile = { version: 1, name: 'Bare', elements: [] };
const ghost = {
  id: 'X9',
  name: 'Ghost',
  kind: 'room',
  x: 0,
  y: 0,
  width: 1,
  depth: 1,
  rotation: 0,
  material: 'stone',
} as const;
interface Rule {
  name: string;
  command: BuildingCommand;
  project: ProjectFile;
  code: string;
  hint: RegExp;
}
const rules: Rule[] = [
  {
    name: 'doorway',
    command: { type: 'doorway', roomId: 'R9' },
    project: file,
    code: 'NOT_FOUND',
    hint: /roomId "R9".*house_list_rooms/,
  },
  {
    name: 'window',
    command: { type: 'window', roomId: 'R9', wall: 'north' },
    project: file,
    code: 'NOT_FOUND',
    hint: /roomId "R9"/,
  },
  {
    name: 'asset',
    command: { type: 'asset', assetId: 'nope', levelId: 'G' },
    project: file,
    code: 'NOT_FOUND',
    hint: /assetId "nope"/,
  },
  {
    name: 'level-copy',
    command: { type: 'level-copy', id: 'Z' },
    project: file,
    code: 'NOT_FOUND',
    hint: /id "Z".*house_list_levels/,
  },
  {
    name: 'level-delete',
    command: { type: 'level-delete', id: 'L9', reassign: 'Q' },
    project: file,
    code: 'NOT_FOUND',
    hint: /house_list_levels/,
  },
  {
    name: 'element',
    command: { type: 'element', element: ghost },
    project: file,
    code: 'NOT_FOUND',
    hint: /element id "X9"/,
  },
  {
    name: 'insert',
    command: { type: 'insert', element: ghost },
    project: file,
    code: 'INVALID_ARGUMENTS',
    hint: /component or void/,
  },
  {
    name: 'no building',
    command: { type: 'room', levelId: 'G' },
    project: bare,
    code: 'COMMAND_REJECTED',
    hint: /house_create_building/,
  },
];
it.each(rules)('maps the model-rule failure for $name to an actionable code', (rule) => {
  let caught: unknown;
  try {
    assertCommandPermission(rule.command, rule.project);
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(ToolError);
  expect((caught as ToolError).detail.code).toBe(rule.code);
  expect((caught as ToolError).message).toMatch(rule.hint);
});
it('lists the ids that do exist when a reference is wrong', () => {
  const room = { ...ghost, id: 'R1', x: 3, y: 3, width: 3, depth: 3, levelId: 'G' };
  const project = { ...file, elements: [room] };
  const attempt = (command: BuildingCommand): ToolError => {
    try {
      assertCommandPermission(command, project);
    } catch (error) {
      if (error instanceof ToolError) return error;
    }
    throw new Error('Expected a ToolError');
  };
  const missing = attempt({ type: 'doorway', roomId: 'R9' });
  expect(missing.detail.valid).toEqual(['R1']);
  expect(missing.message).toContain('Valid ids: R1.');
  expect(attempt({ type: 'level-copy', id: 'Z' }).detail.valid).toEqual(['G']);
});

import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { expect, it } from 'vitest';
import {
  projectFileSchema,
  roomCollisions,
  buildingIssues,
  hasOutsideRoute,
} from '../packages/domain/project-model/src/index.ts';
const house = projectFileSchema.parse(
  JSON.parse(
    readFileSync(
      new URL('../examples/ui-authored/garden-house.house', import.meta.url),
      'utf8',
    ),
  ),
);
it('reopens the UI-authored four-level house with distinct non-overlapping rooms', () => {
  expect(projectFileSchema.parse(JSON.parse(JSON.stringify(house)))).toEqual(house);
  expect(house.building.levels.map((l) => l.elevation).sort((a, b) => a - b)).toEqual([
    -3, 0, 3, 6,
  ]);
  expect(house.elements.filter((e) => e.kind === 'room')).toHaveLength(23);
  expect(roomCollisions(house.elements)).toEqual([]);
});
it('connects every room to the entrance through doors and supported stair landings', () => {
  const rooms = house.elements.filter((e) => e.kind === 'room');
  expect(
    rooms.filter((room) => !hasOutsideRoute(room.id, house.elements)).map((r) => r.name),
  ).toEqual([]);
  expect(
    house.elements
      .filter((e) => e.circulation)
      .map((e) => [e.circulation.from, e.circulation.to]),
  ).toEqual([
    ['B1', 'G'],
    ['G', 'L1'],
    ['L1', 'L2'],
  ]);
});
it('does not invent access when a stair has no supported arrival room', () => {
  const withoutLanding = house.elements.filter((e) => e.id !== 'R12');
  expect(hasOutsideRoute('R13', withoutLanding)).toBe(false);
});
it('has no disconnected hosted openings or unsupported stair landing warnings', () => {
  const problems = buildingIssues(house).filter((issue) =>
    /destination|No doorway|landing.*unsupported|no.*landing/i.test(issue.message),
  );
  expect(problems).toEqual([]);
});

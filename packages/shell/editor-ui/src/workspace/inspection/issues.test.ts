import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { groupIssues, issuesOf } from './house-issues';
import type { HouseIssue } from './house-issues';
const issue = (levelId: string, id: string, message: string): HouseIssue => ({
  levelId,
  id,
  message,
});
const found = [
  issue('B1', 'ST-1', 'Tread is too short.'),
  issue('G', 'RAMP', 'Too steep.'),
  issue('G', 'I20', 'Outside the plot.'),
  issue('G', 'RAMP', 'Landing is too short.'),
];
const floors = ['B1', 'G', 'L1'];

it('shows the open floor first and leaves out floors without issues', () => {
  const order = (open: string): string[] =>
    groupIssues(found, floors, open).map(
      (floor) => `${floor.levelId} ${String(floor.count)}`,
    );
  expect(order('G')).toEqual(['G 3', 'B1 1']);
  expect(order('L1')).toEqual(['B1 1', 'G 3']);
  expect(groupIssues([], floors, 'G')).toEqual([]);
});

it('collects the messages of an element', () => {
  expect(groupIssues(found, floors, 'G')[0]?.groups).toEqual([
    { id: 'RAMP', messages: ['Too steep.', 'Landing is too short.'] },
    { id: 'I20', messages: ['Outside the plot.'] },
  ]);
});

it('never hides an issue of a floor it does not know', () => {
  const lost = groupIssues([...found, issue('X9', 'A1', 'Odd.')], floors, 'G');
  expect(lost.map((floor) => floor.levelId)).toEqual(['G', 'B1', 'X9']);
});

const base = { y: 0, width: 4, depth: 4, rotation: 0, material: 'stone' };
const kitchen: Element = { ...base, id: 'R1', name: 'Kitchen', kind: 'room', x: 0 };
const bath: Element = { ...base, id: 'R2', name: 'Bath', kind: 'room', x: 3 };
const building: Building = {
  plot: { width: 20, depth: 20, front: 0, rear: 0, left: 0, right: 0, north: 0 },
  footprint: { x: 0, y: 0, width: 12, depth: 12, rotation: 0 },
  levels: [{ id: 'G', name: 'Ground', kind: 'ground', elevation: 0, height: 2.8 }],
};

it('names the other room of an overlap, with and without a building', () => {
  const elements = [kitchen, bath];
  const overlaps = (house: Parameters<typeof issuesOf>[0]): HouseIssue[] =>
    issuesOf(house).filter(({ message }) => message.includes('Overlap'));
  expect(overlaps({ elements })).toEqual([issue('G', 'R1', 'Overlaps Bath.')]);
  expect(overlaps({ elements, building })).toEqual([issue('G', 'R1', 'Overlaps Bath.')]);
});

it('does not repeat the name above a message, and parts no range of lengths', () => {
  const at = { ...base, x: 15, y: 5 };
  const sofa: Element = { ...at, id: 'F1', name: 'Garden sofa', kind: 'furniture' };
  const [message = ''] = issuesOf({ elements: [sofa], building }).map((i) => i.message);
  expect(message).toMatch(/^Lies outside the building footprint /);
  expect(message).toContain('(x\u00a013.00\u2060–\u206017.00\u00a0m, y');
});

it('looks for issues once for each state of the document', () => {
  const elements = [kitchen];
  const first = issuesOf({ elements, building });
  expect(issuesOf({ elements, building })).toBe(first);
  expect(issuesOf({ elements: [...elements], building })).not.toBe(first);
});

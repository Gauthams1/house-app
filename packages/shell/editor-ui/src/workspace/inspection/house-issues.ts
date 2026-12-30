import { buildingIssues, spatialWarnings } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Element } from '@house/editor-state';
export interface HouseIssue {
  /** Element that the issue is about. */
  id: string;
  levelId: string;
  message: string;
}
export interface House {
  elements: Element[];
  building?: Building | undefined;
}
/** Ids stand for elements in some messages; people know them by name. */
function readable(
  { id, message }: Omit<HouseIssue, 'levelId'>,
  names: Map<string, string>,
): string {
  const [ids = '', overlap] = message.split(': rooms overlap.');
  if (overlap !== undefined) {
    const other = ids.split('/')[1] ?? '';
    return `Overlaps ${names.get(other) ?? other}.`;
  }
  // The name of the element stands above what is said about it.
  const start = `${names.get(id) ?? id} `;
  const text = message.startsWith(start) ? message.slice(start.length) : message;
  return text.charAt(0).toUpperCase() + whole(text.slice(1));
}
/** Keeps a range of lengths, its axis and its unit in one line. */
const whole = (text: string): string =>
  text.replace(/([xy] )?-?[\d.]+–[\d.]+( m)?/g, (range) =>
    range.replaceAll(' ', '\u00a0').replace('–', '\u2060–\u2060'),
  );
function findIssues({ elements, building }: House): HouseIssue[] {
  if (!building)
    return spatialWarnings(elements).map((warning) => ({ ...warning, levelId: 'G' }));
  const names = new Map(elements.map((e) => [e.id, e.name]));
  const file = { version: 1 as const, name: 'House', elements, building };
  return buildingIssues(file).map(({ id, levelId, message }) => ({
    id,
    levelId,
    message: readable({ id, message }, names),
  }));
}
let last: { of: House; issues: HouseIssue[] } | undefined;
/** The issues of a house, looked for once for every change of the document. */
export function issuesOf(house: House): HouseIssue[] {
  if (last?.of.elements !== house.elements || last.of.building !== house.building)
    last = { of: house, issues: findIssues(house) };
  return last.issues;
}
export interface IssueGroup {
  /** Element that the messages are about. */
  id: string;
  messages: string[];
}
export interface FloorIssues {
  levelId: string;
  count: number;
  groups: IssueGroup[];
}
function byElement(issues: HouseIssue[]): IssueGroup[] {
  const groups = new Map<string, string[]>();
  for (const { id, message } of issues)
    groups.set(id, [...(groups.get(id) ?? []), message]);
  return [...groups].map(([id, messages]) => ({ id, messages }));
}
/** Issues by floor and by element: the open floor first, then from the ground up. */
export function groupIssues(
  issues: HouseIssue[],
  floors: string[],
  open: string,
): FloorIssues[] {
  // A set, so that the open floor comes once and an unknown floor is not left out.
  const order = new Set([open, ...floors, ...issues.map(({ levelId }) => levelId)]);
  return [...order]
    .map((levelId): FloorIssues => {
      const own = issues.filter((issue) => issue.levelId === levelId);
      return { levelId, count: own.length, groups: byElement(own) };
    })
    .filter(({ count }): boolean => count > 0);
}

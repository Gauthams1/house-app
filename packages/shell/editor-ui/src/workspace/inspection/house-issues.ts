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
function readable(message: string, names: Map<string, string>): string {
  const [ids = '', text] = message.split(': rooms overlap.');
  if (text === undefined) return message;
  const other = ids.split('/')[1] ?? '';
  return `Overlaps ${names.get(other) ?? other}.`;
}
function findIssues({ elements, building }: House): HouseIssue[] {
  if (!building)
    return spatialWarnings(elements).map((warning) => ({ ...warning, levelId: 'G' }));
  const names = new Map(elements.map((e) => [e.id, e.name]));
  const file = { version: 1 as const, name: 'House', elements, building };
  return buildingIssues(file).map(({ id, levelId, message }) => ({
    id,
    levelId,
    message: readable(message, names),
  }));
}
let last: { of: House; issues: HouseIssue[] } | undefined;
/** The issues of a house, looked for once for every change of the document. */
export function issuesOf(house: House): HouseIssue[] {
  if (last?.of.elements !== house.elements || last.of.building !== house.building)
    last = { of: house, issues: findIssues(house) };
  return last.issues;
}

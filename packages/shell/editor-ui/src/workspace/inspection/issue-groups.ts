import type { HouseIssue } from './house-issues';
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

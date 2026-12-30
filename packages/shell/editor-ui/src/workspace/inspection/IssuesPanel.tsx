import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { kindName } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { useEditorSelection, useShowElement, useWorkspace } from '@house/editor-react';
import { issuesOf } from './house-issues';
import { groupIssues } from './issue-groups';
import type { FloorIssues, IssueGroup } from './issue-groups';
const counted = (count: number, noun: string): string =>
  `${String(count)} ${noun}${count === 1 ? '' : 's'}`;
/** Everything the checks found, by floor and by element. A press shows the element. */
export function IssuesPanel(): ReactElement {
  const workspace = useWorkspace();
  const { building, activeLevel, elements } = workspace;
  const issues = issuesOf(workspace);
  const levels = [...(building?.levels ?? [])].sort((a, b) => a.elevation - b.elevation);
  const names = new Map(levels.map(({ id, name }) => [id, name]));
  const floors = groupIssues(
    issues,
    levels.map(({ id }) => id),
    activeLevel,
  );
  const count = floors.reduce((sum, floor) => sum + floor.groups.length, 0);
  const byId = new Map(elements.map((e) => [e.id, e]));
  return (
    <div className="issues">
      <h2 tabIndex={-1}>
        {issues.length
          ? `${counted(issues.length, 'issue')} on ${counted(count, 'element')}`
          : 'No issues'}
      </h2>
      <p className="issues-note">Not a structural or regulatory check.</p>
      {floors.map((floor) => (
        <Floor
          key={floor.levelId}
          floor={floor}
          name={names.get(floor.levelId) ?? 'Ground floor'}
          elements={byId}
        />
      ))}
    </div>
  );
}
interface FloorProps {
  floor: FloorIssues;
  name: string;
  elements: Map<string, Element>;
}
function Floor({ floor, name, elements }: FloorProps): ReactElement {
  return (
    <section>
      <h3>
        <span>{name}</span>
        <span>{floor.count}</span>
      </h3>
      {floor.groups.map((group) => (
        <ElementIssues
          key={group.id}
          group={group}
          floor={floor.levelId}
          element={elements.get(group.id)}
        />
      ))}
    </section>
  );
}
interface GroupProps {
  group: IssueGroup;
  floor: string;
  element: Element | undefined;
}
function ElementIssues({ group, floor, element }: GroupProps): ReactElement {
  const show = useShowElement();
  const { activeLevel } = useWorkspace();
  const box = useRef<HTMLDivElement>(null);
  const { id, messages } = group;
  const selected = useEditorSelection().element?.id === id;
  // The floor that opens moves to the top, and takes the pressed element with it.
  useEffect(() => {
    if (selected) box.current?.scrollIntoView({ block: 'nearest' });
  }, [selected, activeLevel]);
  const kind = element ? kindName(element) : '';
  return (
    <div ref={box} className="issue-group" data-selected={selected || undefined}>
      <button
        type="button"
        title="Show on the drawing"
        aria-current={selected || undefined}
        onClick={(): void => {
          show(id, floor);
        }}
      >
        <span>{element?.name ?? id}</span>
        <span className="issue-id">{id.length < 10 ? id : kind}</span>
      </button>
      <ul>
        {messages.map((message, at) => (
          <li key={`${String(at)}:${message}`}>{message}</li>
        ))}
      </ul>
    </div>
  );
}

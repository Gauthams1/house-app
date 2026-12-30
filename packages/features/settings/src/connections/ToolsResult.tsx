import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { mcpScopes, mcpToolCatalog, mcpToolGroup } from '@house/desktop-bridge';
import type { McpScope, McpToolPermission } from '@house/desktop-bridge';
import { Button, Checkbox } from '@house/ui';
import { FilterSelect, SearchField } from '../fields/Filters';
import { Result } from '../layout/Result';
import { Hint } from '../layout/Section';
import { accessNames, toolNeeds, toolState, toolTitle, withTool } from './policy-text';
import type { PolicyEditor } from './usePolicy';
export interface ToolFilter {
  category: McpScope;
  text: string;
  /** Kind of access, or nothing for all. */
  access: string;
}
interface Props {
  editor: PolicyEditor;
  filter: ToolFilter;
  change: (filter: ToolFilter) => void;
}
/** The tools of one category, or of all categories while you search. */
export function ToolsResult({ editor, filter, change }: Props): ReactElement {
  const tools = findTools(filter);
  const category = mcpScopes.find((scope) => scope.id === filter.category);
  const title = filter.text ? 'Search results' : category?.label;
  return (
    <>
      <Result>
        <div className="settings-plate permission-tools">
          <h2>{title}</h2>
          <ToolFilters filter={filter} change={change} />
          <p role="status">
            {tools.length} of {mcpToolCatalog.length} tools
          </p>
          {!filter.text && <Hint>{category?.description}</Hint>}
          <div className="permission-list" key={title}>
            {tools.map((tool) => (
              <ToolRow key={tool.name} tool={tool} editor={editor} />
            ))}
            {!tools.length && (
              <Hint>No matching tools. Change your search or access.</Hint>
            )}
          </div>
        </div>
      </Result>
      <ApplyBar editor={editor} />
    </>
  );
}
function ToolFilters({ filter, change }: Omit<Props, 'editor'>): ReactElement {
  return (
    <div className="settings-two">
      <SearchField
        label="Search all tools"
        value={filter.text}
        change={(text): void => {
          change({ ...filter, text });
        }}
      />
      <FilterSelect
        label="Access"
        all="All access"
        options={Object.entries(accessNames)}
        value={filter.access}
        change={(access): void => {
          change({ ...filter, access });
        }}
      />
    </div>
  );
}
export function findTools({ category, text, access }: ToolFilter): McpToolPermission[] {
  const words = text.trim().toLowerCase();
  return mcpToolCatalog.filter((tool) => {
    if (access && tool.mode !== access) return false;
    if (!words) return mcpToolGroup(tool) === category;
    const label = mcpScopes.find((scope) => scope.id === mcpToolGroup(tool))?.label ?? '';
    return `${toolTitle(tool.name)} ${tool.name} ${tool.description} ${label}`
      .toLowerCase()
      .includes(words);
  });
}
function ToolRow({
  tool,
  editor,
}: {
  tool: McpToolPermission;
  editor: PolicyEditor;
}): ReactElement {
  // `Blocked: Write is off for …`: the word stands by the name, the reason below it.
  const [state, reason = toolNeeds(tool)] = toolState(tool, editor.draft).split(': ');
  return (
    <section className="permission-tool">
      <label className="settings-check">
        <Checkbox
          checked={!editor.draft.disabledTools.includes(tool.name)}
          disabled={editor.locked}
          onCheckedChange={(on): void => {
            editor.edit(withTool(editor.draft, tool.name, on));
          }}
        />
        <b>{toolTitle(tool.name)}</b>
      </label>
      {state === 'Blocked' ? <b>{state}</b> : <span>{state}</span>}
      <p className="permission-name">
        <code>{tool.name}</code> · {accessNames[tool.mode]}
      </p>
      <Hint>{tool.description}</Hint>
      <Hint>{reason}</Hint>
    </section>
  );
}
/** Stands at the bottom of the page while something waits, and says what came of it. */
function ApplyBar({ editor }: { editor: PolicyEditor }): ReactElement | null {
  const { changes, message, failed, busy, locked } = editor;
  const bar = useRef<HTMLDivElement>(null);
  useEffect((): void => {
    // The buttons go when nothing waits any more: the outcome takes over the keyboard.
    if (!changes && document.activeElement === document.body) bar.current?.focus();
  }, [changes]);
  if (!changes && !message) return null;
  return (
    <div className="permission-bar" ref={bar} tabIndex={-1}>
      <p role={failed ? 'alert' : 'status'} className={failed ? 'settings-error' : ''}>
        {message ||
          `${String(changes)} ${changes === 1 ? 'change' : 'changes'} not applied`}
      </p>
      {changes > 0 && (
        <>
          <Button type="button" disabled={busy} onClick={editor.discard}>
            Discard
          </Button>
          <Button
            type="button"
            variant="default"
            disabled={locked}
            onClick={(): void => void editor.apply()}
          >
            Apply
          </Button>
        </>
      )}
    </div>
  );
}

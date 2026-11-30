import { useState } from 'react';
import type { ReactElement } from 'react';
import { mcpToolCatalog, mcpScopes, mcpToolGroup } from '@house/desktop-bridge';
import type { McpToolPermission } from '@house/desktop-bridge';
import type { McpPolicyEditor } from './useMcpPolicy';
import { ExposureTool } from './ExposureTool';
import { ScopeControls } from './ScopeControls';
import { CatalogFilters } from './CatalogFilters';
export function ExposureCatalog({ editor }: { editor: McpPolicyEditor }): ReactElement {
  const [query, setQuery] = useState(''),
    [mode, setMode] = useState('all');
  const tools = filteredTools(query, mode);
  return (
    <>
      <CatalogFilters query={query} mode={mode} setQuery={setQuery} setMode={setMode} />
      <p>
        {tools.length} of {mcpToolCatalog.length} tool names · search changes the view
        only
      </p>
      <CatalogGroups tools={tools} editor={editor} />
      {!tools.length && <p>No matching tools. Clear the search or capability filter.</p>}
    </>
  );
}
function CatalogGroups({
  tools,
  editor,
}: {
  tools: McpToolPermission[];
  editor: McpPolicyEditor;
}): ReactElement {
  return (
    <div role="group" aria-label="Complete MCP tool inventory">
      {mcpScopes.map((scope): ReactElement => {
        const group = tools.filter((t) => mcpToolGroup(t) === scope.id);
        return group.length ? (
          <section
            className="mcp-category"
            key={scope.id}
            aria-label={`${scope.label} tools`}
          >
            <ScopeControls scope={scope} editor={editor} />
            {group.map((tool): ReactElement => (
              <ExposureTool key={tool.name} tool={tool} editor={editor} />
            ))}
          </section>
        ) : (
          <span key={scope.id} />
        );
      })}
    </div>
  );
}
function filteredTools(query: string, mode: string): McpToolPermission[] {
  return mcpToolCatalog.filter(
    (t) =>
      (mode === 'all' || t.mode === mode) &&
      `${t.name} ${t.description} ${t.read.join(' ')} ${t.write.join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
}

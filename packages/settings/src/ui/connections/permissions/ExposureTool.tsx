import { Checkbox, Badge } from '@house/ui';
import type { ReactElement } from 'react';
import { mcpToolReason } from '@house/desktop-bridge';
import type { McpToolPermission } from '@house/desktop-bridge';
import type { McpPolicyEditor } from './useMcpPolicy';
export function ExposureTool({
  tool,
  editor,
}: {
  tool: McpToolPermission;
  editor: McpPolicyEditor;
}): ReactElement {
  const reason = mcpToolReason(tool, editor.draft);
  return (
    <article className="mcp-tool-row" aria-label={tool.name}>
      <div>
        <div className="mcp-tool-heading">
          <code>{tool.name}</code>
          <Badge variant="outline">{tool.mode}</Badge>
        </div>
        <p>{tool.description}</p>
        <small>
          Read: {[...new Set([...tool.read, ...tool.write])].join(', ') || 'none'} ·
          Write:{' '}
          {tool.write.join(', ') || (tool.dynamic ? 'resolved per command' : 'none')}
        </small>
        <small>
          {reason || 'Included in draft exposure'}
          {requiresModelGrant(tool) && !reason
            ? ' · project or local-session model grant also required'
            : ''}
        </small>
        {(tool.mode === 'write' || tool.dynamic) && (
          <small>
            Target, reference and affected-category permissions are also checked for each
            payload.
          </small>
        )}
      </div>
      <label>
        Expose
        <Checkbox
          aria-label={`Expose ${tool.name}`}
          checked={!editor.draft.disabledTools.includes(tool.name)}
          disabled={editor.busy}
          onCheckedChange={(e): void => {
            editor.tool(tool.name, e);
          }}
        />
      </label>
    </article>
  );
}

function requiresModelGrant(tool: McpToolPermission): boolean {
  return (
    tool.mode === 'write' &&
    (!!tool.dynamic || tool.write.some((id) => id !== 'application' && id !== 'library'))
  );
}

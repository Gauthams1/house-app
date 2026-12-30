import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { Disclosure } from '@house/ui';
import { Hint } from '../layout/Section';
import { CopyBlock } from './CopyBlock';
const read =
  'Use the local Home MCP server. Discover its tools. Call house_get_app_state and house_list_projects, use house_open_project to select the intended project if needed. App actions use the app revision; model actions use document revision. Call house_get_project, confirm projectId, revision, metre units and current building/levels. Inspect rooms, assets, openings, circulation, relationships and issues using the available read tools. Report unsupported operations honestly. Do not edit the document yet. This task concerns the house model, not application source code.';
const edit =
  'Use Home MCP to implement my requested house-model change. First read house_get_project and relevant stable element IDs at the current revision. Use house_preview_changes with projectId, revision and a supported command or batch; show the validated impact for review. After I approve and enable MCP model edits in Home, call house_apply_changes with the returned changeSetId, current revision and a unique idempotencyKey. Re-read affected elements and issues. On stale revision or project switch, re-read and preview again. Do not infer building-code or structural approval. Home UI Undo can reverse the transaction.';
const source =
  'Work in the House app repository that this coding client has open. Read AGENTS.md, docs/relationships/IMPLEMENTATION-HANDOFF.md, docs/relationships/ARCHITECTURE.md, docs/relationships/VERIFICATION.md and the remaining docs/tickets/relationships tickets. Preserve current changes and ../assets. Complete the documented architecture in small end-to-end slices, using OpenDesign before new UI flows, atomic Redux commands, typed MCP boundaries, undo/redo and save/reopen. Follow strict lint limits and run pnpm check. Document exact test evidence and remaining limitations; do not mark a ticket complete from model-only code. Use your repository file tools for code edits; Home MCP controls app navigation, local project library and house documents; it does not edit application source. Do not use screen sharing.';
/** First requests for an assistant: look around, then propose a change. */
export function RequestStep(): ReactElement {
  const { developerMode } = usePreferences();
  return (
    <>
      <CopyBlock label="1. Inspect the open house" text={read} />
      <CopyBlock label="2. Request a previewed edit" text={edit} />
      {developerMode && <SourceRequest />}
    </>
  );
}
function SourceRequest(): ReactElement {
  return (
    <Disclosure summary="Developer: ask an assistant to work on Home itself">
      <div className="connection-more">
        <Hint>
          Open the Home repository in Claude Code, Codex or OpenCode and paste this. The
          assistant reads and changes the code with its own tools; Home does not give
          access to it.
        </Hint>
        <CopyBlock label="Repository request" text={source} />
      </div>
    </Disclosure>
  );
}

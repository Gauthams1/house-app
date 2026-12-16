import type { SyncedWorkspace } from '@house/project-model';
import { staleRevision, toolError } from './mcp-errors';

export interface WriteGateState {
  writes: boolean;
  snapshot: SyncedWorkspace | undefined;
  connected: boolean;
  busy: boolean;
}

export function assertEditable(gate: WriteGateState): SyncedWorkspace {
  if (!gate.writes)
    throw toolError({
      code: 'WRITE_DISABLED',
      message: 'Model writes are disabled.',
      hint: 'The user must enable model writes for this connection in Settings > Connections; retrying will not help.',
    });
  if (gate.snapshot?.readOnly)
    throw toolError({
      code: 'WRITE_DISABLED',
      message: 'This project is read-only (reviewer mode).',
      hint: 'Ask the user to open an editable project; retrying will not help.',
    });
  if (!gate.snapshot || !gate.connected)
    throw toolError({
      code: 'UNAVAILABLE',
      message: 'Open a project first.',
      hint: 'Ask the user to open a project in Home, or call house_open_project.',
    });
  if (gate.busy)
    throw toolError({
      code: 'WRITE_BUSY',
      message: 'A model command outcome is pending or unknown.',
      hint: 'Wait for its acknowledgement or restart Home before retrying; read the model first, it may already have applied.',
    });
  return gate.snapshot;
}

export function assertCurrentProject(
  request: { revision: number; projectId?: string | undefined },
  current: SyncedWorkspace,
): void {
  if (request.revision !== current.revision)
    throw staleRevision('document', request.revision, current.revision);
  if (request.projectId !== undefined && request.projectId !== current.projectId)
    throw toolError({
      code: 'PROJECT_CHANGED',
      message: 'Active project changed. Read the project again.',
      hint: 'Call house_get_building; its projectId and revision are the current ones.',
      data: { currentProjectId: current.projectId },
    });
}

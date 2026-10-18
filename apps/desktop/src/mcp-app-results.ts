import { z } from 'zod';
import { applicationState, executeApplicationRequest } from './application-channel';
import { applicationRequest } from './mcp-app-tools';
import {
  activeWorkspace,
  commandAccessEnabled,
  commandGrantScope,
} from './document-command-channel';
const reads: Record<string, () => unknown> = {
  house_get_app_state: () => ({
    ...applicationState(),
    projects: undefined,
    modelRevision: activeWorkspace()?.revision,
    modelWrites: commandAccessEnabled(),
    modelGrantScope: commandGrantScope(),
  }),
  house_get_preferences: () => {
    const { preferences, theme, grid } = applicationState();
    return { preferences, theme, grid };
  },
  house_list_projects: () => {
    const state = applicationState();
    return {
      revision: state.revision,
      activeProjectId: state.activeProjectId,
      projects: state.projects,
    };
  },
  house_export_project: exportProject,
};
function exportProject(): unknown {
  const state = applicationState();
  const workspace = activeWorkspace();
  if (!state.activeProjectId || state.activeProjectId !== workspace?.projectId)
    throw new Error('Open a synchronized project first.');
  return {
    projectId: state.activeProjectId,
    revision: workspace.revision,
    file: workspace.file,
  };
}
export async function applicationToolResult(
  name: string,
  value: unknown,
): Promise<unknown> {
  const read = reads[name];
  if (read) {
    z.strictObject({}).parse(value ?? {});
    return read();
  }
  const request = applicationRequest(name, value);
  if (request === undefined) return undefined;
  if (name === 'house_history' && !commandAccessEnabled())
    throw new Error('Model editing grant is disabled.');
  return executeApplicationRequest(request);
}

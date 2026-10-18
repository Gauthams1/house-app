import { buildingRequestJsonSchema } from '@house/project-model';
export const commandTool = {
  name: 'house_command',
  description:
    'Apply one validated building command atomically through the active renderer. Requires enabled model writes and current revision. Read after errors/timeouts; Undo in House reverses accepted edits.',
  inputSchema: buildingRequestJsonSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
};

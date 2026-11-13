import { buildingRequestJsonSchema } from '@house/project-model';
import { commandDescription } from './mcp-write-docs';
export const commandTool = {
  name: 'house_command',
  description: commandDescription,
  inputSchema: buildingRequestJsonSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
};

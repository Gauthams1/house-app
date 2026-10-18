import type {
  SingleBuildingCommand,
  ProjectFile,
  ModelElement,
} from '@house/project-model';
import type { McpScope } from '@house/desktop-bridge';
import { elementCategory } from './mcp-command-scopes';
const reads: Partial<Record<SingleBuildingCommand['type'], McpScope[]>> = {
  initialize: ['spaces', 'components', 'openings', 'circulation', 'relationships'],
  room: ['building', 'levels'],
  asset: ['assets', 'levels'],
  doorway: ['spaces'],
  window: ['spaces'],
  circulation: ['levels'],
};
export function requestedReads(
  command: SingleBuildingCommand,
  file: ProjectFile,
): McpScope[] {
  if (command.type === 'attach') return hostRead(command.hostId, file);
  if (command.type === 'asset')
    return [...(reads.asset ?? []), ...(command.roomId ? ['spaces' as const] : [])];
  if (command.type === 'element' || command.type === 'insert')
    return elementReads(command.element, file);
  return reads[command.type] ?? [];
}
function hostRead(id: string, file: ProjectFile): McpScope[] {
  const e = file.elements.find((e) => e.id === id);
  return e ? [elementCategory(e)] : [];
}
function elementReads(e: ModelElement, file: ProjectFile): McpScope[] {
  return [
    ...(e.levelId ? ['levels' as const] : []),
    ...(e.roomId ? ['spaces' as const] : []),
    ...(e.opening ? ['spaces' as const] : []),
    ...(e.circulation ? ['levels' as const] : []),
    ...(e.attachment ? hostRead(e.attachment.hostId, file) : []),
  ];
}

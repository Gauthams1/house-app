import type {
  ProjectFile,
  ModelElement,
  SingleBuildingCommand,
} from '@house/project-model';
import type { McpScope } from '@house/desktop-bridge';
import { applyRules, elementCategory, fixed } from './mcp-command-scopes';
import type { ScopeRules } from './mcp-command-scopes';
// Adding a command type without a read rule here fails to compile.
const readRules: ScopeRules = {
  initialize: fixed('spaces', 'components', 'openings', 'circulation', 'relationships'),
  room: fixed('building', 'levels'),
  asset: (command) => [
    'assets',
    'levels',
    ...(command.roomId ? ['spaces' as const] : []),
  ],
  doorway: fixed('spaces'),
  window: fixed('spaces'),
  circulation: fixed('levels'),
  attach: (command, file) => hostRead(command.hostId, file),
  element: (command, file) => elementReads(command.element, file),
  insert: (command, file) => elementReads(command.element, file),
  new: fixed(),
  plot: fixed(),
  site: fixed(),
  footprint: fixed(),
  move: fixed(),
  rotate: fixed(),
  'level-add': fixed(),
  'level-edit': fixed(),
  'level-copy': fixed(),
  'level-delete': fixed(),
  detach: fixed(),
  'topology-migrate': fixed(),
  'delete-element': fixed(),
};
export function requestedReads(
  command: SingleBuildingCommand,
  file: ProjectFile,
): McpScope[] {
  return applyRules(readRules, command, file);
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

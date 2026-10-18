import type {
  SingleBuildingCommand,
  ProjectFile,
  ModelElement,
} from '@house/project-model';
import type { McpScope } from '@house/desktop-bridge';
const scopes: Partial<Record<SingleBuildingCommand['type'], McpScope[]>> = {
  initialize: ['building'],
  new: ['building'],
  plot: ['plot'],
  footprint: ['building'],
  move: ['building'],
  rotate: ['building'],
  'level-add': ['levels'],
  'level-edit': ['levels'],
  'level-copy': ['levels'],
  'level-delete': ['levels'],
  room: ['spaces'],
  asset: ['components'],
  doorway: ['openings'],
  window: ['openings'],
  circulation: ['circulation'],
  attach: ['relationships'],
  detach: ['relationships'],
  'topology-migrate': ['spaces', 'components', 'relationships'],
};
export function elementCategory(e: ModelElement): McpScope {
  if (e.kind === 'room') return 'spaces';
  if (['door', 'window'].includes(e.kind)) return 'openings';
  if (['stair', 'ramp'].includes(e.kind)) return 'circulation';
  return 'components';
}
export function requestedScopes(
  command: SingleBuildingCommand,
  file: ProjectFile,
): McpScope[] {
  if (command.type === 'element' || command.type === 'insert')
    return [elementCategory(command.element)];
  if (command.type === 'delete-element') {
    const element = file.elements.find((e) => e.id === command.id);
    return element ? [elementCategory(element)] : [];
  }
  return scopes[command.type] ?? [];
}

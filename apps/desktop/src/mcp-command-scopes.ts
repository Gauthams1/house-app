import type {
  ElementKind,
  SingleBuildingCommand,
  ProjectFile,
  ModelElement,
} from '@house/project-model';
import type { McpScope } from '@house/desktop-bridge';
type CommandType = SingleBuildingCommand['type'];
type CommandOf<K extends CommandType> = Extract<SingleBuildingCommand, { type: K }>;
type ScopeRule<C> = (command: C, file: ProjectFile) => McpScope[];
export type ScopeRules = { [K in CommandType]: ScopeRule<CommandOf<K>> };
// Adding an element kind without a category here fails to compile.
const categories: Record<ElementKind, McpScope> = {
  room: 'spaces',
  door: 'openings',
  window: 'openings',
  stair: 'circulation',
  ramp: 'circulation',
  furniture: 'components',
  component: 'components',
  void: 'components',
};
export function elementCategory(e: ModelElement): McpScope {
  return categories[e.kind];
}
export const fixed =
  (...ids: McpScope[]): ScopeRule<unknown> =>
  () =>
    ids;
const ofElement: ScopeRule<{ element: ModelElement }> = (command) => [
  elementCategory(command.element),
];
// Adding a command type without a scope rule here fails to compile, so no
// command can ship without declaring the categories it needs write access to.
const scopeRules: ScopeRules = {
  initialize: fixed('building'),
  new: fixed('building'),
  plot: fixed('plot'),
  site: fixed('plot'),
  footprint: fixed('building'),
  move: fixed('building'),
  rotate: fixed('building'),
  'level-add': fixed('levels'),
  'level-edit': fixed('levels'),
  'level-copy': fixed('levels'),
  'level-delete': fixed('levels'),
  room: fixed('spaces'),
  asset: fixed('components'),
  doorway: fixed('openings'),
  window: fixed('openings'),
  circulation: fixed('circulation'),
  attach: fixed('relationships'),
  detach: fixed('relationships'),
  'topology-migrate': fixed('spaces', 'components', 'relationships'),
  element: ofElement,
  insert: ofElement,
  'delete-element': (command, file) => {
    const element = file.elements.find((e) => e.id === command.id);
    return element ? [elementCategory(element)] : [];
  },
};
// Fails closed: a command type with no rule throws instead of needing no scope.
export function applyRules(
  rules: ScopeRules,
  command: SingleBuildingCommand,
  file: ProjectFile,
): McpScope[] {
  if (!Object.hasOwn(rules, command.type))
    throw new Error(`Unknown command type: ${command.type}`);
  const rule = rules[command.type] as ScopeRule<SingleBuildingCommand>;
  return rule(command, file);
}
export function requestedScopes(
  command: SingleBuildingCommand,
  file: ProjectFile,
): McpScope[] {
  return applyRules(scopeRules, command, file);
}

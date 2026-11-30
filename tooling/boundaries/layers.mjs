import { groupRank } from '../workspace/packages.mjs';
export const rendererPackages = [
  'ui-tokens',
  'ui-icons',
  'ui',
  'panel-system',
  'editor-react',
  'scene',
  'project-browser',
  'building-controls',
  'landscape-controls',
  'properties-panel',
  'asset-library',
  'settings',
  'workspace-shell',
  'authoring',
  'plan-view',
  'example-projects',
  'editor-ui',
];
const foundations = ['project-model', 'editor-state', 'editor-react', 'ui'];
const allowed = {
  'ui-tokens': [],
  'ui-icons': [],
  ui: ['ui-tokens', 'ui-icons'],
  'panel-system': ['ui'],
  'editor-react': ['editor-state', 'project-model'],
  scene: ['editor-state', 'project-model'],
  'asset-catalog': [],
  'project-model': ['asset-catalog'],
  authoring: ['project-model'],
  'plan-view': ['editor-react', 'editor-state', 'project-model', 'scene', 'ui'],
  'example-projects': ['project-model'],
  'project-browser': foundations,
  'building-controls': foundations,
  'landscape-controls': foundations,
  'properties-panel': [...foundations, 'building-controls'],
  'asset-library': foundations,
  settings: [...foundations, 'desktop-bridge', 'asset-library'],
  'workspace-shell': ['ui', 'panel-system'],
};
export function assertDependency(source, target) {
  if (source === 'editor-ui') return;
  if (source in allowed && !allowed[source].includes(target)) {
    throw new Error(`${source} cannot depend on ${target}`);
  }
}
export function assertAcyclic(graph, name, stack = []) {
  if (stack.includes(name))
    throw new Error(`Package cycle: ${[...stack, name].join(' -> ')}`);
  for (const next of graph[name] ?? []) assertAcyclic(graph, next, [...stack, name]);
}
/** A package may import its own group or a lower one, never a higher one. */
export function assertGroupOrder(source, sourceGroup, target, targetGroup) {
  if (groupRank(targetGroup) <= groupRank(sourceGroup)) return;
  throw new Error(
    `${source} (${sourceGroup}) cannot depend on ${target} (${targetGroup}): higher group`,
  );
}

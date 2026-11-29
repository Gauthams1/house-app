import {
  assetCatalog,
  buildingMetrics,
  elementRelationships,
  wallQuantities,
} from '@house/project-model';
import type { ProjectFile, ModelElement } from '@house/project-model';
import { page } from './mcp-read-schema';
import type { ReadArguments } from './mcp-read-schema';
import { requiredById } from './mcp-read-lookup';
import { serverInfo } from './mcp-server-info';
import { issuesView, plotView, roomView } from './mcp-read-views';
const isRoom = (e: ModelElement): boolean => e.kind === 'room';
export function readData(
  name: string,
  args: ReadArguments,
  file: ProjectFile | undefined,
  revision: number,
): unknown {
  if (name === 'house_server_info') return serverInfo(file, revision);
  if (name.includes('asset') || name.includes('material'))
    return catalog(name, args, revision);
  if (!file) throw new Error('Open a project first');
  const specific = scalar(name, args, file, revision);
  if (specific !== undefined) return specific;
  return page(collection(name, args, file), args, revision);
}
function rooms(file: ProjectFile): ModelElement[] {
  return file.elements.filter(isRoom);
}
function scalar(
  name: string,
  args: ReadArguments,
  file: ProjectFile,
  revision: number,
): unknown {
  const getters: Record<string, () => unknown> = {
    house_get_relationships: (): unknown =>
      page(relationshipItems(args, file), args, revision),
    house_get_project: (): unknown => file,
    house_get_building: (): unknown => file.building ?? null,
    house_get_plot: (): unknown => plotView(file),
    house_get_issues: (): unknown => issuesView(file, args, revision),
    house_get_metrics: (): unknown => buildingMetrics(file),
    house_get_level: (): unknown =>
      requiredById(file.building?.levels ?? [], args.id, 'level'),
    house_get_room: (): unknown =>
      roomView(requiredById(rooms(file), args.id, 'room'), file),
    house_get_element: (): unknown => requiredById(file.elements, args.id, 'element'),
  };
  return getters[name]?.();
}
type Collection = (args: ReadArguments, file: ProjectFile) => unknown[];
const matching = (args: ReadArguments, file: ProjectFile): ModelElement[] =>
  file.elements.filter((e): boolean => elementMatches(e, args));
// Tools not listed here fall back to the filtered element list.
const collections: Record<string, Collection> = {
  house_list_levels: (_args, file) => file.building?.levels ?? [],
  house_get_quantities: (args, file) =>
    wallQuantities(file).filter(
      (q): boolean => !args.levelId || q.levelId === args.levelId,
    ),
  house_list_rooms: (args, file) =>
    matching(args, file)
      .filter(isRoom)
      .map((e) => roomView(e, file)),
  house_get_openings: (args, file) => matching(args, file).filter((e) => !!e.opening),
  house_get_circulation: (args, file) =>
    matching(args, file).filter((e) => !!e.circulation),
};
function collection(name: string, args: ReadArguments, file: ProjectFile): unknown[] {
  const list = Object.hasOwn(collections, name) ? collections[name] : undefined;
  return (list ?? matching)(args, file);
}
function elementMatches(e: ModelElement, args: ReadArguments): boolean {
  return (
    (!args.levelId || (e.levelId ?? 'G') === args.levelId) &&
    (!args.kind || e.kind === args.kind) &&
    (!args.query || e.name.toLowerCase().includes(args.query.toLowerCase()))
  );
}
function catalog(name: string, args: ReadArguments, revision: number): unknown {
  const material = name.includes('material');
  const items = assetCatalog.filter(
    (a): boolean =>
      (!material || a.category === 'Materials') &&
      (!args.query || a.name.toLowerCase().includes(args.query.toLowerCase())),
  );
  return name.startsWith('house_get_')
    ? requiredById(items, args.id, material ? 'material' : 'asset')
    : page(items, args, revision);
}
function relationshipItems(args: ReadArguments, file: ProjectFile): unknown[] {
  return elementRelationships(file.elements).filter(
    (r) => !args.id || r.source === args.id || r.target === args.id,
  );
}

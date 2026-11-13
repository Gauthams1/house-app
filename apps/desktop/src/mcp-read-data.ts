import {
  assetCatalog,
  buildingIssues,
  buildingMetrics,
  elementRelationships,
  wallQuantities,
} from '@house/project-model';
import type { ProjectFile, ModelElement } from '@house/project-model';
import { page } from './mcp-read-schema';
import type { ReadArguments } from './mcp-read-schema';
import { requiredById } from './mcp-read-lookup';
import { serverInfo } from './mcp-server-info';
import { plotView, roomView } from './mcp-read-views';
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
  return file.elements.filter((e): boolean => e.kind === 'room');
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
    house_get_metrics: (): unknown => buildingMetrics(file),
    house_get_level: (): unknown =>
      requiredById(file.building?.levels ?? [], args.id, 'level'),
    house_get_room: (): unknown =>
      roomView(requiredById(rooms(file), args.id, 'room'), file),
    house_get_element: (): unknown => requiredById(file.elements, args.id, 'element'),
  };
  return getters[name]?.();
}
function collection(name: string, args: ReadArguments, file: ProjectFile): unknown[] {
  if (name === 'house_list_levels') return file.building?.levels ?? [];
  if (name === 'house_get_issues')
    return buildingIssues(file).filter(
      (e): boolean => !args.levelId || e.levelId === args.levelId,
    );
  if (name === 'house_get_quantities')
    return wallQuantities(file).filter(
      (q): boolean => !args.levelId || q.levelId === args.levelId,
    );
  const elements = file.elements.filter((e): boolean => elementMatches(e, args));
  if (name === 'house_list_rooms')
    return elements
      .filter((e): boolean => e.kind === 'room')
      .map((e) => roomView(e, file));
  if (name === 'house_get_openings') return elements.filter((e): boolean => !!e.opening);
  if (name === 'house_get_circulation')
    return elements.filter((e): boolean => !!e.circulation);
  return elements;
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

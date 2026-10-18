import { permittedToolNames, assertToolPermission } from './mcp-tool-access';
import {
  assetCatalog,
  buildingIssues,
  wallQuantities,
  elementRelationships,
} from '@house/project-model';
import type { ProjectFile, ModelElement } from '@house/project-model';
import { readDescriptions } from './mcp-read-tools';
import { readArguments, page } from './mcp-read-schema';
import type { ReadArguments } from './mcp-read-schema';
import { modelProjectId } from './document-command-channel';
export function readToolResult(
  name: string,
  value: unknown,
  file: ProjectFile | undefined,
  revision: number,
): object | undefined {
  if (!readDescriptions[name]) return undefined;
  try {
    assertToolPermission(name);
    const args = readArguments.parse(value ?? {});
    const data = readData(name, args, file, revision);
    return {
      structuredContent: { projectId: modelProjectId(), revision, data },
      content: [
        {
          type: 'text',
          text: JSON.stringify({ projectId: modelProjectId(), revision, data }),
        },
      ],
    };
  } catch (error) {
    return {
      isError: true,
      content: [
        { type: 'text', text: error instanceof Error ? error.message : 'Read failed' },
      ],
    };
  }
}
function readData(
  name: string,
  args: ReadArguments,
  file: ProjectFile | undefined,
  revision: number,
): unknown {
  if (name === 'house_server_info')
    return {
      units: 'metres',
      maxPage: 200,
      maxBatch: 100,
      tools: permittedToolNames(),
    };
  if (name.includes('asset') || name.includes('material'))
    return catalog(name, args, revision);
  if (!file) throw new Error('Open a project first');
  const specific = scalar(name, args, file, revision);
  if (specific !== undefined) return specific;
  return page(collection(name, args, file), args, revision);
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
    house_get_plot: (): unknown => file.building?.plot ?? null,
    house_get_level: (): unknown => required(file.building?.levels ?? [], args.id),
    house_get_room: (): unknown =>
      required(
        file.elements.filter((e): boolean => e.kind === 'room'),
        args.id,
      ),
    house_get_element: (): unknown => required(file.elements, args.id),
  };
  return getters[name]?.();
}
function collection(name: string, args: ReadArguments, file: ProjectFile): unknown[] {
  if (name === 'house_list_levels') return file.building?.levels ?? [];
  if (name === 'house_get_issues')
    return buildingIssues(file).filter(
      (e): boolean => !args.levelId || e.levelId === args.levelId,
    );
  if (name === 'house_get_quantities') return wallQuantities(file);
  const elements = file.elements.filter((e): boolean => elementMatches(e, args));
  if (name === 'house_list_rooms')
    return elements.filter((e): boolean => e.kind === 'room');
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
function required<T extends { id: string }>(items: T[], id: string | undefined): T {
  const item = items.find((e): boolean => e.id === id);
  if (!item) throw new Error('Provide an existing id');
  return item;
}
function catalog(name: string, args: ReadArguments, revision: number): unknown {
  const items = assetCatalog.filter(
    (a): boolean =>
      (!name.includes('material') || a.category === 'Materials') &&
      (!args.query || a.name.toLowerCase().includes(args.query.toLowerCase())),
  );
  return name.startsWith('house_get_')
    ? required(items, args.id)
    : page(items, args, revision);
}

function relationshipItems(args: ReadArguments, file: ProjectFile): unknown[] {
  return elementRelationships(file.elements).filter(
    (r) => !args.id || r.source === args.id || r.target === args.id,
  );
}

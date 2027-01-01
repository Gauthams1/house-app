import { fileNameOf, wallQuantities } from '@house/project-model';
import type { ModelElement } from '@house/project-model';
import type { Preferences, ProjectFile, RootState } from '@house/editor-state';
import { loadSheets } from '@house/plan-view';
import { projectIn } from '../projects/project-transfer';
/** Something that can be exported from the open project. */
export interface ExportKind {
  /** On the button and in the message. */
  title: string;
  extension: string;
  type: string;
  /** What of the project is in the file, for its name. Empty when it is all of it. */
  part: (state: RootState) => string;
  content: (state: RootState) => string | Promise<string>;
}
type KindName = Preferences['exportFormat'] | 'walls';
export const exportKinds: Record<KindName, ExportKind> = {
  json: {
    ...{ title: 'Project file', extension: 'json', type: 'application/json' },
    part: () => '',
    content: (state) => JSON.stringify(projectIn(state), null, 2),
  },
  svg: {
    ...{ title: 'Drawing', extension: 'svg', type: 'image/svg+xml' },
    part: openFloor,
    content: (state) =>
      drawingSvg(projectIn(state), state.preferences, state.workspace.activeLevel),
  },
  csv: {
    ...{ title: 'Element schedule', extension: 'csv', type: 'text/csv' },
    part: () => 'element schedule',
    content: (state) => scheduleCsv(projectIn(state)),
  },
  walls: {
    ...{ title: 'Wall quantities', extension: 'json', type: 'application/json' },
    part: () => 'wall quantities',
    content: wallsText,
  },
};
/** The file is called after the project, and after what of it is inside. */
export function exportName({ part, extension }: ExportKind, state: RootState): string {
  const names = [projectIn(state).name, part(state)].filter(Boolean);
  return fileNameOf(names.join(', '), extension);
}
function openFloor({ workspace: { building, activeLevel } }: RootState): string {
  return building?.levels.find(({ id }) => id === activeLevel)?.name ?? '';
}
function wallsText(state: RootState): string {
  const quantities = {
    units: 'metres; area in square metres',
    status: 'schematic; orthogonal shared walls only',
    walls: wallQuantities(projectIn(state)),
  };
  return JSON.stringify(quantities, null, 2);
}
export function scheduleCsv(file: ProjectFile): string {
  return [
    'id,name,kind,width_m,depth_m,x_m,y_m,rotation_deg,material,level_id,elevation_m,interior_finish,exterior_finish,wall_thickness_m,from_level,to_level,sill_m',
    ...file.elements.map((item): string =>
      [
        item.id,
        item.name,
        item.kind,
        item.width,
        item.depth,
        item.x,
        item.y,
        item.rotation,
        item.material,
        ...buildingCells(item, file),
      ]
        .map(csvCell)
        .join(','),
    ),
  ].join('\n');
}
/** One floor as a sheet. Without its id: the floor that all elements are on. */
export async function drawingSvg(
  file: ProjectFile,
  preferences: Preferences,
  level?: string,
): Promise<string> {
  const { drawSheet } = await loadSheets();
  return drawSheet({ file, preferences, level }).svg;
}

function csvCell(value: string | number): string {
  const text =
    typeof value === 'string' && /^[=+\-@]/.test(value) ? `'${value}` : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function buildingCells(item: ModelElement, file: ProjectFile): (string | number)[] {
  return [
    item.levelId ?? 'G',
    elementElevation(item, file),
    ...finishCells(item),
    item.circulation?.from ?? '',
    item.circulation?.to ?? '',
    item.opening?.sill ?? '',
  ];
}
function finishCells(item: ModelElement): (string | number)[] {
  return [
    item.finishes?.interior ?? '',
    item.finishes?.exterior ?? '',
    item.finishes?.thickness ?? '',
  ];
}

function elementElevation(item: ModelElement, file: ProjectFile): number {
  return (
    file.building?.levels.find((l): boolean => l.id === (item.levelId ?? 'G'))
      ?.elevation ?? 0
  );
}

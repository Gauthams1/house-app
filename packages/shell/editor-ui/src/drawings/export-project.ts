import type { ModelElement } from '@house/project-model';
import type { Preferences, ProjectFile } from '@house/editor-state';
import { loadSheets } from '@house/plan-view';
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

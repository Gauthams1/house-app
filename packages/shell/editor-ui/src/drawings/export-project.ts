import type { ModelElement } from '@house/project-model';
import type { Preferences, ProjectFile } from '@house/editor-state';
function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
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
function modelSvg(file: ProjectFile, p: Preferences): string {
  const factor = 1000 / Number(p.scale);
  return file.elements
    .map(
      (e): string =>
        `<g transform="translate(${String(e.x * factor)} ${String(e.y * factor)}) rotate(${String(e.rotation)})"><rect x="${String(e.kind === 'furniture' ? (-e.width * factor) / 2 : 0)}" y="${String(e.kind === 'furniture' ? (-e.depth * factor) / 2 : 0)}" width="${String(e.width * factor)}" height="${String(e.depth * factor)}" fill="none" stroke="black" stroke-width="${String(p.lineWeight)}"/>${p.showLabels ? `<text x="1" y="3" font-size="2">${escapeXml(e.id)}</text>` : ''}</g>`,
    )
    .join('');
}
export function drawingSvg(file: ProjectFile, p: Preferences): string {
  const [width, height] = p.sheet === 'A3' ? [420, 297] : [297, 210];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}mm" height="${String(height)}mm" viewBox="0 0 ${String(width)} ${String(height)}"><rect width="100%" height="100%" fill="white"/><g transform="translate(30 30)">${modelSvg(file, p)}</g><text x="20" y="${String(height - 20)}" font-size="4">${escapeXml(file.name)} · ${escapeXml(p.author)} · 1:${p.scale} · schematic draft</text></svg>`;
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

import { resolveAttachments } from './relationships/evaluate';
import { resolveOpening } from './spatial-geometry';
import type { ProjectFile } from './project-file';
import type { ModelElement } from './element-schema';
import type { BuildingCommand } from './building/building-commands';
export function transformHouse(file: ProjectFile, command: BuildingCommand): void {
  const f = file.building?.footprint;
  if (!f) return;
  if (command.type === 'move') {
    file.elements = file.elements.map((e): ModelElement =>
      e.architecture?.anchor === 'site'
        ? e
        : { ...e, x: e.x + command.x - f.x, y: e.y + command.y - f.y },
    );
    Object.assign(f, { x: command.x, y: command.y });
  } else if (command.type === 'rotate') rotateHouse(file);
  file.elements = resolveAttachments(file.elements);
}
function rotateHouse(file: ProjectFile): void {
  const f = file.building?.footprint;
  if (!f) return;
  file.elements = file.elements.map((e): ModelElement =>
    e.architecture?.anchor === 'site'
      ? e
      : {
          ...e,
          x: f.x + f.depth - (e.y - f.y),
          y: f.y + e.x - f.x,
          rotation: (e.rotation + 90) % 360,
        },
  );
  file.elements = file.elements.map((e): ModelElement =>
    resolveOpening(e, file.elements),
  );
  [f.width, f.depth] = [f.depth, f.width];
  f.rotation = (f.rotation + 90) % 360;
}

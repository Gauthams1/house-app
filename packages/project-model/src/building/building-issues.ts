import { circulationClearance, landingSupported } from '../circulation-clearance';
import { roomCollisions } from './building-spaces';
import type { ProjectFile } from '../project-file';
import type { ModelElement } from '../element-schema';
import { accessWarnings } from '../opening-intervals';
import { circulationMetrics } from './building-placement';
export interface BuildingIssue {
  id: string;
  levelId: string;
  message: string;
}
export function buildingIssues(file: ProjectFile): BuildingIssue[] {
  const overlaps = roomCollisions(file.elements).map((message): BuildingIssue => ({
    id: message.split('/')[0] ?? '',
    levelId:
      file.elements.find((e): boolean => e.id === message.split('/')[0])?.levelId ?? 'G',
    message,
  }));
  return [
    ...overlaps,
    ...file.elements.flatMap((e): BuildingIssue[] =>
      elementIssues(e, file).map((message): BuildingIssue => ({
        id: e.id,
        levelId: e.levelId ?? 'G',
        message,
      })),
    ),
  ];
}
function elementIssues(e: ModelElement, file: ProjectFile): string[] {
  if (e.kind === 'room')
    return [
      ...accessWarnings(e, file.elements),
      ...(Math.abs(e.rotation % 90) > 1e-6
        ? [
            'Angled walls render independently; shared-wall quantities require orthogonal rooms.',
          ]
        : []),
    ];
  if (!e.circulation) return [];
  const m = circulationMetrics(e, file);
  return [
    ...(e.kind === 'ramp' && m.slope > 1 / 12
      ? [
          `Slope ${(m.slope * 100).toFixed(1)}% exceeds the illustrative 1:12 reference; verify project requirements.`,
        ]
      : []),
    ...(e.circulation.landing < e.width
      ? ['Landing is shorter than the circulation width.']
      : []),
    ...(e.kind === 'stair' && m.tread < 0.25
      ? ['Tread is below the illustrative 250 mm reference.']
      : []),
    ...clearanceIssues(e, file),
    'Guards and structural support require design review.',
  ];
}

function clearanceIssues(e: ModelElement, file: ProjectFile): string[] {
  const clearance = circulationClearance(e, file);
  return [
    ...(landingSupported(e, file)
      ? []
      : ['Arrival landing has no supporting room slab.']),
    ...(clearance === undefined
      ? ['Headroom unresolved: no overhead slabs modeled.']
      : clearance < 2
        ? [
            `Modeled slab clearance ${clearance.toFixed(2)} m is below the illustrative 2 m reference.`,
          ]
        : []),
  ];
}

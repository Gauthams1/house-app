import { circulationClearance, landingSupported } from '../circulation-clearance';
import { roomCollisions } from './building-spaces';
import type { ProjectFile } from '../project-file';
import type { ModelElement } from '../element-schema';
import { accessWarnings } from '../opening-intervals';
import { circulationMetrics } from './building-placement';
import { issueChecks, issueNotChecked, severityOf } from './issue-catalog';
import type { IssueGap, IssueSeverity } from './issue-catalog';
import { objectIssues } from './object-issues';
import type { IssueDraft } from './object-issues';
export interface BuildingIssue {
  id: string;
  levelId: string;
  message: string;
  severity: IssueSeverity;
  code: string;
}
export interface IssueReport {
  issues: BuildingIssue[];
  counts: Record<IssueSeverity, number>;
  checked: (IssueGap & { severity: IssueSeverity })[];
  notChecked: IssueGap[];
}
const draft = (code: string, message: string): IssueDraft => ({ code, message });
export function buildingIssues(file: ProjectFile): BuildingIssue[] {
  const overlaps = roomCollisions(file.elements).map((message): BuildingIssue => {
    const id = message.split('/')[0] ?? '';
    const levelId = file.elements.find((e): boolean => e.id === id)?.levelId ?? 'G';
    return {
      id,
      levelId,
      message,
      severity: severityOf('room-overlap'),
      code: 'room-overlap',
    };
  });
  return [
    ...overlaps,
    ...file.elements.flatMap((e): BuildingIssue[] =>
      [...elementIssues(e, file), ...objectIssues(e, file)].map((d): BuildingIssue => ({
        id: e.id,
        levelId: e.levelId ?? 'G',
        message: d.message,
        severity: severityOf(d.code),
        code: d.code,
      })),
    ),
  ];
}
/** Issues plus what was and was not examined, so an empty list is never read as "all good". */
export function buildingIssueReport(file: ProjectFile, levelId?: string): IssueReport {
  const issues = buildingIssues(file).filter(
    (i): boolean => !levelId || i.levelId === levelId,
  );
  const skipped = issueChecks.filter((c): boolean => !!c.needsBuilding && !file.building);
  return {
    issues,
    counts: {
      error: issues.filter((i): boolean => i.severity === 'error').length,
      advisory: issues.filter((i): boolean => i.severity === 'advisory').length,
    },
    checked: issueChecks
      .filter((c): boolean => !skipped.includes(c))
      .map(({ code, severity, description }) => ({ code, severity, description })),
    notChecked: [
      ...skipped.map((c): IssueGap => ({
        code: c.code,
        description: `Not run (no plot or footprint is set up): ${c.description}`,
      })),
      ...issueNotChecked,
    ],
  };
}
function accessIssue(message: string): IssueDraft {
  return draft(
    message.startsWith('No doorway') ? 'no-doorway' : 'door-destination-mismatch',
    message,
  );
}
function elementIssues(e: ModelElement, file: ProjectFile): IssueDraft[] {
  if (e.kind === 'room')
    return [
      ...accessWarnings(e, file.elements).map(accessIssue),
      ...(Math.abs(e.rotation % 90) > 1e-6
        ? [
            draft(
              'angled-walls',
              'Angled walls render independently; shared-wall quantities require orthogonal rooms.',
            ),
          ]
        : []),
    ];
  if (!e.circulation) return [];
  const m = circulationMetrics(e, file);
  return [
    ...(e.kind === 'ramp' && m.slope > 1 / 12
      ? [
          draft(
            'ramp-slope',
            `Slope ${(m.slope * 100).toFixed(1)}% exceeds the illustrative 1:12 reference; verify project requirements.`,
          ),
        ]
      : []),
    ...(e.circulation.landing < e.width
      ? [draft('landing-short', 'Landing is shorter than the circulation width.')]
      : []),
    ...(e.kind === 'stair' && m.tread < 0.25
      ? [draft('stair-tread', 'Tread is below the illustrative 250 mm reference.')]
      : []),
    ...clearanceIssues(e, file),
    draft(
      'design-review-required',
      'Guards and structural support require design review.',
    ),
  ];
}

function clearanceIssues(e: ModelElement, file: ProjectFile): IssueDraft[] {
  const clearance = circulationClearance(e, file);
  return [
    ...(landingSupported(e, file)
      ? []
      : [draft('landing-unsupported', 'Arrival landing has no supporting room slab.')]),
    ...(clearance === undefined
      ? [draft('headroom', 'Headroom unresolved: no overhead slabs modeled.')]
      : clearance < 2
        ? [
            draft(
              'headroom',
              `Modeled slab clearance ${clearance.toFixed(2)} m is below the illustrative 2 m reference.`,
            ),
          ]
        : []),
  ];
}

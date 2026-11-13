export type IssueSeverity = 'error' | 'advisory';
export interface IssueCheck {
  code: string;
  severity: IssueSeverity;
  description: string;
  needsBuilding?: boolean;
}
export interface IssueGap {
  code: string;
  description: string;
}
/**
 * Every check `buildingIssues` can raise. `error` = the model contradicts itself or the
 * plot; `advisory` = a schematic reference or design-review point, not a verdict.
 */
export const issueChecks: IssueCheck[] = [
  { code: 'room-overlap', severity: 'error', description: 'Rooms on one level overlap.' },
  {
    code: 'no-doorway',
    severity: 'advisory',
    description: 'A room has no usable doorway.',
  },
  {
    code: 'door-destination-mismatch',
    severity: 'error',
    description: 'A doorway no longer meets the room it leads to.',
  },
  {
    code: 'angled-walls',
    severity: 'advisory',
    description: 'A room is not orthogonal, so shared-wall quantities do not apply.',
  },
  {
    code: 'ramp-slope',
    severity: 'advisory',
    description: 'Ramp slope against the illustrative 1:12 reference.',
  },
  {
    code: 'landing-short',
    severity: 'advisory',
    description: 'Landing shorter than the circulation width.',
  },
  {
    code: 'stair-tread',
    severity: 'advisory',
    description: 'Stair tread against the illustrative 250 mm reference.',
  },
  {
    code: 'landing-unsupported',
    severity: 'advisory',
    description: 'Arrival landing has no supporting room slab.',
  },
  {
    code: 'headroom',
    severity: 'advisory',
    description: 'Modelled slab clearance against the illustrative 2 m reference.',
  },
  {
    code: 'design-review-required',
    severity: 'advisory',
    description: 'Every stair and ramp needs guard and structural design review.',
  },
  {
    code: 'object-outside-plot',
    severity: 'error',
    description: 'Furniture, vehicle, stair or ramp footprint leaves the plot.',
    needsBuilding: true,
  },
  {
    code: 'object-outside-footprint',
    severity: 'advisory',
    description: 'Object lies outside the building footprint where it should be inside.',
    needsBuilding: true,
  },
  {
    code: 'vehicle-in-setback',
    severity: 'advisory',
    description: 'Ground-level vehicle overlaps a modelled setback.',
    needsBuilding: true,
  },
  {
    code: 'circulation-crosses-room',
    severity: 'advisory',
    description: 'Stair or ramp straddles a room boundary instead of sitting inside one.',
    needsBuilding: true,
  },
];
/** Disciplines no issue check covers: an empty issue list is not a clean bill of health. */
export const issueNotChecked: IssueGap[] = [
  { code: 'structure', description: 'Structural adequacy, loads, foundations, guards.' },
  { code: 'fire-egress', description: 'Fire safety, travel distance and escape routes.' },
  {
    code: 'accessibility',
    description:
      'Accessibility compliance beyond the illustrative stair/ramp references.',
  },
  { code: 'daylight-ventilation', description: 'Daylight, ventilation and overheating.' },
  {
    code: 'zoning-bylaws',
    description: 'Local setback, coverage and floor-area rules; modelled setbacks only.',
  },
  { code: 'room-standards', description: 'Minimum room sizes and habitability rules.' },
  { code: 'mep', description: 'Plumbing, electrical, HVAC, energy and acoustics.' },
];
export function severityOf(code: string): IssueSeverity {
  return issueChecks.find((c): boolean => c.code === code)?.severity ?? 'advisory';
}

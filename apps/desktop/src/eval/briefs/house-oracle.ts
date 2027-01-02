import { placementOverflows } from '@house/project-model';
import type { BuildingMetrics, ModelElement, ProjectFile } from '@house/project-model';
import { check, near } from './types';
import type { Check, World } from './types';
import { createdIdChecks, historyChecks, undoBaselineCheck } from './history-oracle';

interface Page<T> {
  items: T[];
}
interface Level {
  id: string;
  elevation: number;
}
interface IssuesData {
  issues: { severity: string; code: string }[];
  checked: string[];
  notChecked: string[];
}
const n = (value: number | null | undefined): string => String(value);

function areaCheck(
  name: string,
  area: { areaM2: number; areaCents: number } | null,
  cents: number,
): Check {
  const text = `${n(area?.areaM2)} m2 = ${n(area?.areaCents)} cents`;
  return check(name, near(area?.areaCents ?? 0, cents, 0.01), text);
}
function siteChecks(m: BuildingMetrics): Check[] {
  const ratio = m.coverageRatio ?? 0;
  return [
    areaCheck('plot area is 25 cents', m.plot, 25),
    areaCheck('footprint area is 10 cents', m.footprint, 10),
    check(
      'coverage ratio is 0.4',
      near(ratio, 0.4, 0.001),
      `coverage ${n(m.coverageRatio)}`,
    ),
  ];
}
function floorChecks(m: BuildingMetrics): Check[] {
  const { floorArea, glazing } = m;
  const ratio = (id: string): number =>
    glazing.levels.find((l) => l.levelId === id)?.ratio ?? -1;
  const total = floorArea.aboveGroundGrossM2 + floorArea.basementM2;
  return [
    check(
      'basement area is reported apart from above-ground area',
      floorArea.basementM2 > 0 && near(floorArea.totalM2, total, 0.01),
      `basement ${n(floorArea.basementM2)} m2, above ground ${n(floorArea.aboveGroundGrossM2)} m2`,
    ),
    check(
      'only the top floor is glazed',
      glazing.derived &&
        near(ratio('L2'), 1, 0.001) &&
        ratio('G') === 0 &&
        ratio('L1') === 0,
      glazing.levels.map((l) => `${l.levelId}:${n(l.ratio)}`).join(' '),
    ),
  ];
}
const label = (levels: Level[]): string =>
  levels.map((l) => `${l.id}@${String(l.elevation)}`).join(' ');

function joins(stairs: ModelElement[], a: string, b: string): boolean {
  const pair = [a, b].sort().join();
  return stairs.some(
    (s) => [s.circulation?.from, s.circulation?.to].sort().join() === pair,
  );
}
async function levelChecks(world: World): Promise<Check[]> {
  const levels = (await world.read<Page<Level>>('house_list_levels')).items;
  const order = [...levels].sort((a, b) => a.elevation - b.elevation);
  const query = { kind: 'stair' };
  const stairs = (await world.read<Page<ModelElement>>('house_get_circulation', query))
    .items;
  const linked = order
    .slice(1)
    .map((level, i) => joins(stairs, order[i]?.id ?? '', level.id));
  return [
    check(
      'levels sit at -3, 0, 3 and 6 m',
      label(order) === 'B1@-3 G@0 L1@3 L2@6',
      label(order),
    ),
    check(
      'a stair joins every adjacent pair of levels',
      linked.length === 3 && linked.every(Boolean),
      `${String(stairs.length)} stairs, adjacent pairs linked: ${linked.join('/')}`,
    ),
  ];
}
async function placementChecks(world: World): Promise<Check[]> {
  const cars = await world.read<Page<ModelElement>>('house_list_elements', {
    kind: 'furniture',
    levelId: 'B1',
  });
  const ramps = await world.read<Page<ModelElement>>('house_get_circulation', {
    kind: 'ramp',
  });
  const project = await world.read<ProjectFile>('house_get_project');
  const outside = [...placementOverflows(project)].filter(([, metres]) => metres > 0);
  const parked = cars.items.filter((c) => c.assetId?.startsWith('CAR-')).length;
  return [
    check(
      'three cars park in the basement and a ramp links it to the ground floor',
      parked === 3 && ramps.items.length >= 1,
      `${String(parked)} cars on B1, ${String(ramps.items.length)} ramps`,
    ),
    check(
      'every car, stair and ramp lies inside the plot',
      outside.length === 0,
      `outside: ${outside.map(([id, m]) => `${id} by ${m.toFixed(2)} m`).join(', ') || 'none'}`,
    ),
  ];
}
async function issueChecks(world: World): Promise<Check[]> {
  const data = await world.read<IssuesData>('house_get_issues', { limit: 200 });
  const errors = data.issues.filter((i) => i.severity === 'error').map((i) => i.code);
  return [
    check(
      'no model issue has severity error',
      errors.length === 0,
      `${String(data.issues.length)} issues, errors: ${errors.join(',') || 'none'}`,
    ),
    check(
      'issues say what was and was not checked',
      data.checked.length > 0 && data.notChecked.length > 0,
      `${String(data.checked.length)} checked, ${String(data.notChecked.length)} not checked`,
    ),
  ];
}
/** The outcome oracle for the house brief; the undo check runs last because it undoes. */
export async function assertHouse(world: World): Promise<Check[]> {
  const metrics = await world.read<BuildingMetrics>('house_get_metrics');
  return [
    ...siteChecks(metrics),
    ...floorChecks(metrics),
    ...(await levelChecks(world)),
    ...(await placementChecks(world)),
    ...(await issueChecks(world)),
    ...(await createdIdChecks(world)),
    ...historyChecks(world),
    undoBaselineCheck(world),
  ];
}

import { localPoint } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { BuildingView, SpatialViewState } from './scene-types';
interface Rule {
  /** The plot and what stands on it. Without it a view shows the house on the table. */
  site?: true;
  /** Roofs, canopies, parapets, solar panels and the lamps under a roof. */
  roof?: true;
  /** Only the current floor. */
  floor?: true;
}
const rules: Record<BuildingView, Rule> = {
  exterior: { site: true, roof: true },
  cutaway: {},
  interior: { floor: true },
  section: { roof: true },
  site: { site: true, roof: true },
  stacked: { roof: true },
  active: { floor: true },
  roof: { roof: true },
};
const roofTypes = new Set<string | undefined>(['roof', 'canopy', 'parapet', 'solar']);
const siteTypes = new Set<string | undefined>(['lawn', 'boundary', 'retaining']);
const terraceTypes = new Set<string | undefined>(['slab', 'path']);
const outside = new WeakMap<Element[], ReadonlySet<string>>();
const ruleOf = (state: SpatialViewState): Rule => rules[state.buildingView ?? 'exterior'];
const levelOf = (e: Element): string => e.levelId ?? 'G';
export function showsSite(state: SpatialViewState): boolean {
  return ruleOf(state).site === true;
}
/** True when the view looks at one floor and moves up and down with it. */
export function followsFloor(state: SpatialViewState): boolean {
  return ruleOf(state).floor === true && state.building !== undefined;
}
export function visibleInView(e: Element, state: SpatialViewState): boolean {
  const rule = ruleOf(state);
  if (!rule.roof && (roofTypes.has(e.architecture?.type) || hangs(e))) return false;
  if (followsFloor(state) && levelOf(e) !== state.activeLevel && !arrives(e, state))
    return false;
  return rule.site === true || !gardenIds(state).has(e.id);
}
/** Above this height a lamp hangs under a roof, in metres. */
const OVERHEAD = 2;
function hangs({ architecture }: Element): boolean {
  return architecture?.type === 'light' && architecture.offset > OVERHEAD;
}
/** Stairs from another floor that end on the current one. */
export function arrives(e: Element, state: SpatialViewState): boolean {
  const { activeLevel } = state;
  return levelOf(e) !== activeLevel && e.circulation?.to === activeLevel;
}
/** What stands outside of the house. A project without a plot has no outside. */
export function gardenIds(state: SpatialViewState): ReadonlySet<string> {
  const known = outside.get(state.elements);
  if (known) return known;
  const rooms = state.elements.filter((e) => e.kind === 'room');
  const terraces = state.elements.filter(
    (e) =>
      terraceTypes.has(e.architecture?.type) && e.architecture?.anchor === 'building',
  );
  const garden =
    state.building && rooms.length > 0
      ? state.elements.filter((e) => inGarden(e, [...rooms, ...terraces]))
      : [];
  const ids = new Set(garden.map((e) => e.id));
  outside.set(state.elements, ids);
  return ids;
}
function inGarden(e: Element, floors: Element[]): boolean {
  if (e.kind === 'ramp' || e.architecture?.anchor === 'site') return true;
  if (siteTypes.has(e.architecture?.type)) return true;
  return e.kind === 'furniture' && !floors.some((floor) => standsOn(e, floor));
}
function standsOn(e: Element, floor: Element): boolean {
  const at = localPoint(floor, e);
  return (
    levelOf(floor) === levelOf(e) &&
    Math.abs(at.x - floor.width / 2) <= floor.width / 2 &&
    Math.abs(at.y - floor.depth / 2) <= floor.depth / 2
  );
}
/**
 * Where the north–south section cuts, in metres from the left edge of the plan: through
 * the middle of the footprint, or of the rooms when these stand elsewhere.
 */
export function sectionAt(state: SpatialViewState): number {
  const footprint = state.building?.footprint;
  const middle = footprint ? footprint.x + footprint.width / 2 : 0;
  const rooms = state.elements.filter((e) => e.kind === 'room');
  if (rooms.length === 0) return middle;
  const left = Math.min(...rooms.map((e) => e.x));
  const right = Math.max(...rooms.map((e) => e.x + e.width));
  return footprint && middle > left && middle < right ? middle : (left + right) / 2;
}
/** Rise of the view of the whole house, as height over distance. */
export const WHOLE_HOUSE_RISE = 0.76;
/** Share of a floor's depth in the picture that the floor above it leaves open. */
const OPEN = 0.5;
/** Floors stand apart in Whole house. The ground floor stays, the roof lies on top. */
export function floorLift(e: Element, state: SpatialViewState): number {
  const { building } = state;
  if (!building || state.buildingView !== 'stacked') return 0;
  const order = [...building.levels].sort((a, b) => a.elevation - b.elevation);
  const ground = order.findIndex((l) => l.kind === 'ground');
  const index = order.findIndex((l) => l.id === levelOf(e));
  const roof = roofTypes.has(e.architecture?.type) ? 1 : 0;
  return (index - Math.max(0, ground) + roof) * floorGap(building);
}
/** Metres between two floors on top of the height of a storey. */
function floorGap({ footprint, levels }: Building): number {
  const heights = levels.map((l) => l.elevation).sort((a, b) => a - b);
  const storey = Math.max(0, ...heights.slice(1).map((h, i) => h - (heights[i] ?? h)));
  const side = Math.min(footprint.width, footprint.depth);
  return Math.max(1.5, OPEN * Math.SQRT2 * side * WHOLE_HOUSE_RISE - storey);
}

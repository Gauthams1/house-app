import { assetCatalog } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { DrawSymbol, PlanSymbol } from './path-tools';
import * as fixtures from './fixtures';
import * as furniture from './furniture';
import * as outdoor from './outdoor';
/** First match wins, so sets and special cases come before the general words. */
const rules: [RegExp, DrawSymbol][] = [
  [/pendant|chandelier/i, fixtures.light],
  [/dining table|coffee table/i, furniture.table],
  [/dining chair/i, furniture.chair],
  [/outdoor dining/i, furniture.bistroSet],
  [/dining/i, furniture.diningSet],
  [/lounge set/i, furniture.loungeSet],
  [/\bstools?\b|bar chair/i, furniture.stools],
  [/modular sofa/i, furniture.cornerSofa],
  [/armchair|lounge chair/i, furniture.sofa],
  [/\bsofa\b/i, furniture.sofa],
  [/\bbeds?\b/i, furniture.bed],
  [/vanity/i, fixtures.vanity],
  [/\bWC\b|toilet/i, fixtures.toilet],
  [/shower set/i, fixtures.showerSet],
  [/shower/i, fixtures.showerTray],
  [/appliance/i, fixtures.appliances],
  [/\bsink\b/i, fixtures.sink],
  [/washer|dryer/i, fixtures.washer],
  [/wardrobe|cabinet/i, furniture.cabinet],
  [/kitchen|counter|island\b(?! tree)/i, furniture.worktop],
  [/equipment|inverter|outdoor unit/i, fixtures.equipment],
  [/curtain|sheers/i, fixtures.curtain],
  [/light|sconce|\blamp\b/i, fixtures.light],
  [/solar/i, outdoor.solarPanel],
  [/interceptor|motorcycle|\bbike\b/i, outdoor.motorcycle],
  [/\bcar\b|\bsuv\b|sedan|honda|lexus|toyota|mercedes/i, outdoor.car],
  [/coconut|\bpalms?\b/i, outdoor.palm],
  [/\btree\b|palo ?verde/i, outdoor.tree],
  [/saguaro|barrel/i, outdoor.cactus],
  [/agave|yucca|succulent/i, outdoor.rosette],
  [/ocotillo|grass/i, outdoor.canes],
  [/boulder|cobble|\brocks?\b|outcrop/i, outdoor.rock],
  [/planter|\bpot\b/i, outdoor.pot],
  [/plant|fern|shrub|foliage/i, outdoor.shrub],
];
const names = new Map(assetCatalog.map((a) => [a.id, a.name]));
function rule(text: string | undefined): DrawSymbol | undefined {
  return text ? rules.find(([pattern]) => pattern.test(text))?.[1] : undefined;
}
/**
 * The catalogue item decides; the element's own name only helps when it has none.
 * Site planting without a catalogue item is a tree, as in 3D.
 */
export function drawFor(e: Element): DrawSymbol {
  const known = e.assetId ? rule(names.get(e.assetId)) : undefined;
  if (known) return known;
  return isPlanting(e) ? outdoor.tree : (rule(e.name) ?? furniture.plainObject);
}
const plants = new Set<DrawSymbol>([
  outdoor.palm,
  outdoor.tree,
  outdoor.cactus,
  outdoor.rosette,
  outdoor.canes,
  outdoor.shrub,
]);
/** True for anything that grows, whether it is site planting or a catalogue plant. */
export function isPlant(e: Element): boolean {
  return isPlanting(e) || (e.kind === 'furniture' && plants.has(drawFor(e)));
}
const isPlanting = (e: Element): boolean => e.architecture?.type === 'planting';
/** Site planting grows as one round plant in the middle of its bed, as in 3D. */
export function planSymbol(e: Element): PlanSymbol {
  const girth = Math.min(e.width, e.depth);
  return isPlanting(e) ? drawFor(e)(girth, girth) : drawFor(e)(e.width, e.depth);
}

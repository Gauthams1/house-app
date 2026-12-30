/** Names that the rule below would leave wrong, unclear or the same for two items. */
const chosen: Record<string, string> = {
  'Frangipani / plumeria tree': 'Frangipani tree',
  'Flowering shrub / bougainvillea': 'Bougainvillea',
  'Outdoor planter pots · planter pot clay': 'Clay planter pot',
  'Outdoor planter pots · ceramic pot': 'Ceramic planter pot',
  'Garden rocks/boulders · boulder 01': 'Garden boulder',
  'Garden rocks/boulders · rock 07': 'Garden rock A',
  'Garden rocks/boulders · rock 09': 'Garden rock B',
  'Cream marble/large tile': 'Large cream marble tile',
  'Exterior timber soffit/slats': 'Exterior timber slats',
  'Driveway/pavers': 'Driveway pavers',
  'Plaster · Plaster001': 'Plaster 001',
  'Stone · Travertine003': 'Travertine',
  'Wood · Wood093': 'Wood 093',
  'Concrete · Concrete034': 'Concrete 034',
  'Paving · PavingStones036': 'Paving stones',
  'Lounge armchairs · modern arm chair 01': 'Modern armchair',
  'Lounge armchairs · mid century lounge chair': 'Mid-century lounge chair',
  'Coffee tables · modern coffee table 01': 'Modern coffee table A',
  'Coffee tables · modern coffee table 02': 'Modern coffee table B',
  'Interior dining set · dining table': 'Dining table',
  'Interior dining set · dining chair 02': 'Dining chair',
  'Bar stools · bar chair round 01': 'Round bar chair',
  'Existing CC0 sofa · alternative': 'Alternative sofa',
  'Schematic passenger car': 'Passenger car',
  'Sunset/twilight HDRI': 'Twilight sky',
  'Alternative sunset HDRI': 'Sunset sky',
  'Sink + faucet': 'Sink and tap',
  'Cushions/throws · throw pillows 01': 'Throw pillows',
  'Basement excavation/retaining shell': 'Basement excavation and retaining walls',
  'Stair void/staircase': 'Staircase and stair void',
};
/**
 * The name of a catalogue item as people read it: without the code or file name after
 * the dot, and with words for the signs. Vehicles say when their shape is approximate.
 */
export function shortAssetName(name: string): string {
  const [plain = name] = name.split(' · ');
  const approximate = name.includes('custom approximation') ? ' (approx.)' : '';
  return chosen[name] ?? plain.replace(/\s*[+/]\s*/g, ' and ') + approximate;
}
const categories: Record<string, string> = {
  'Procedural geometry': 'Building parts',
  'Kitchen/Bath': 'Kitchen and bath',
};
export function assetCategoryName(category: string): string {
  return categories[category] ?? category;
}

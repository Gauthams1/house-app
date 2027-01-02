/** Cars that the catalogue no longer has, and the one that stands in for each. */
const retired: Record<string, string> = {
  'VEH-CAR': 'CAR-glc',
  'VEH-001': 'CAR-glc',
  'VEH-002': 'CAR-camry-2026',
  'CAR-gls': 'CAR-es350',
};
/** The id to use today for an asset that an older project or agent names. */
export const currentAssetId = (id: string): string => retired[id] ?? id;

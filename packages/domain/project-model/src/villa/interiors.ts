import type { ModelElement } from '../element-schema';
import { assetCatalog } from '@house/asset-catalog';
type Row = [string, string, string, number, number, number, number, number];
const rows: Row[] = [
  ['GL', 'Living sofa', 'FUR-001-ALT', 9.2, 13.2, 2.8, 1, 0.8],
  ['GL', 'Coffee table', 'FUR-003-1', 10.8, 14.3, 1.2, 0.6, 0.4],
  ['GL', 'Lounge chair', 'FUR-002-1', 12.6, 13, 1, 1, 0.9],
  ['GD', 'Dining table', 'FUR-004-1', 10.4, 18, 2.3, 1, 0.75],
  ['FL', 'Family lounge sofa', 'FUR-001-ALT', 11, 9.5, 3, 1, 0.8],
  ['G2', 'Bedroom 2 bed', 'BUILTIN-BED', 5.2, 13.4, 1.8, 2.1, 0.6],
  ['G1', 'Parents bed', 'BUILTIN-BED', 16.3, 13.2, 1.8, 2.1, 0.6],
  ['FM', 'Master bed', 'BUILTIN-BED', 5.2, 21, 1.8, 2.1, 0.6],
  ['F4', 'Bedroom 4 bed', 'BUILTIN-BED', 5.2, 10.8, 1.8, 2.1, 0.6],
  ['GK', 'Show kitchen island', 'BUILTIN-KITCHEN', 5.2, 21, 2.2, 1, 0.9],
  ['GW', 'Work kitchen counter', 'BUILTIN-KITCHEN', 8.8, 22.8, 2.5, 0.6, 0.9],
  ['GU', 'Laundry counter', 'BUILTIN-KITCHEN', 17.5, 17, 2.4, 0.6, 0.9],
  ['GB', 'Bath vanity', 'BUILTIN-VANITY', 4, 17.6, 1.4, 0.55, 0.85],
  ['GE', 'Parents vanity', 'BUILTIN-VANITY', 14.8, 17, 1.4, 0.55, 0.85],
  ['FE', 'Master vanity', 'BUILTIN-VANITY', 9, 22.8, 2, 0.55, 0.85],
  ['FB', 'Bath 4 vanity', 'BUILTIN-VANITY', 4, 17.7, 1.4, 0.55, 0.85],
  ['FW', 'Wardrobe', 'BUILTIN-CABINET', 11, 21, 0.6, 3, 2.5],
  ['BG', 'Basement car 1', 'CAR-glc', 4.95, 13, 2.1, 4.568, 1.62],
  ['BG', 'Basement car 2', 'CAR-es350', 8.15, 13, 2.205, 4.985, 1.945],
  ['BG', 'Basement car 3', 'CAR-camry-2026', 11.41, 13, 2.094, 4.915, 1.445],
  ['', 'Rear outdoor dining', 'FUR-005', 10, 31.5, 3, 2, 0.8],
  ['GB', 'WC 2 (measured proxy)', '', 4.5, 16.3, 0.5, 0.7, 0.8],
  ['GE', 'Parents WC (measured proxy)', '', 15.4, 16, 0.5, 0.7, 0.8],
  ['FB', 'WC 4 (measured proxy)', '', 4.5, 14.5, 0.5, 0.7, 0.8],
  ['FE', 'Master WC (measured proxy)', '', 9.8, 19.4, 0.5, 0.7, 0.8],
  ['GB', 'Shower 2 (measured proxy)', '', 3.7, 16.5, 0.9, 0.9, 0.12],
  ['GE', 'Parents shower (measured proxy)', '', 14.2, 16.1, 0.9, 0.9, 0.12],
  ['FB', 'Shower 4 (measured proxy)', '', 3.7, 15, 0.9, 0.9, 0.12],
  ['FE', 'Master shower (measured proxy)', '', 8.3, 19.5, 1.2, 1.2, 0.12],
  ['BE', 'Inverter and pump equipment (measured proxy)', '', 16, 10.5, 2, 1, 1.4],
];
export function villaInteriors(rooms: ModelElement[]): ModelElement[] {
  return rows.map(
    ([roomId, name, assetId, x, y, width, depth, height], i): ModelElement => ({
      id: `I${String(i)}`,
      name,
      kind: 'furniture',
      x,
      y,
      width,
      depth,
      height,
      rotation: 0,
      material: 'timber',
      levelId: rooms.find((r): boolean => r.id === roomId)?.levelId ?? 'G',
      ...(roomId ? { roomId } : {}),
      ...(assetCatalog.some((a): boolean => a.id === assetId) ? { assetId } : {}),
    }),
  );
}

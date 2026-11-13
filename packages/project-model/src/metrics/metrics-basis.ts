/** 1 cent = 1/100 acre = 40.468564224 m² (1 acre = 4046.8564224 m²). */
export const SQUARE_METRES_PER_CENT = 40.468564224;
export function round(value: number, places: number): number {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale || 0;
}
export const area = (value: number): number => round(value, 3);
export const ratio = (value: number): number => round(value, 4);
export const metricsBasis: string[] = [
  'Units: metres and square metres, rounded to 0.001 m² (ratios to 0.0001). 1 cent = 40.468564224 m².',
  'Plot is the rectangle width × depth with its origin at (0,0); plan y grows downward and the front setback is y = 0. Plot area is the rectangle, not a surveyed boundary.',
  'Buildable area = (width - left - right) × (depth - front - rear), clamped at zero: a plain setback offset, not a zoning envelope.',
  'Footprint area = footprint width × depth. footprint.rotation is stored metadata and does not rotate the rectangle.',
  'Coverage ratio = footprint area ÷ plot area. Statutory ground-coverage definitions (projections, balconies, basement exclusion) are not applied.',
  'Room area = modelled width × depth of each room rectangle on its level (levelId defaults to G). Wall thickness is neither added nor deducted; overlapping rooms are counted twice (see overlappingRoomPairs).',
  'Above-ground gross floor area sums levels of kind ground and upper; basement levels are reported separately and never added to it. Slab voids are listed but not deducted.',
  'Gross above-ground floor area ÷ plot area is arithmetic only and is not a bylaw floor-area ratio.',
  'Glazing covers rooms with implicit walls only. A room edge with no neighbouring room counts as an external wall; wall height defaults to 2.8 m when a room has no height.',
  'Glazed area = full external wall area where the exterior finish is glass, plus window width × opening height for windows whose offset lies on an external wall part. Basement levels are excluded from the above-ground glazing ratio.',
];
export const metricsNotEvaluated: string[] = [
  'Structural design, loads, foundations and retaining walls',
  'Fire safety, egress distances and compartmentation',
  'Accessibility (stair/ramp compliance, door clearances, lifts)',
  'Daylight, ventilation and overheating (a glazing ratio is not a daylight factor)',
  'Zoning, floor-area-ratio and bylaw compliance, including legal setback and coverage definitions',
  'MEP services, energy performance and acoustics',
  'Site levels, drainage, utilities and neighbouring-property constraints',
];

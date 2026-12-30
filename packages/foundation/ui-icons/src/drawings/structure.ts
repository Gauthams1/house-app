import type { Drawing } from './drawing';
/** The house itself: levels, walls, openings and the parts built on them. */
export const structure = {
  project: { line: 'M2.75 13.25V6.75L8 2.25l5.25 4.5v6.5z', solid: 'M6.5 9h3v4.5h-3z' },
  model: {
    line: 'M4.5 9.25l-2 1L8 13.25l5.5-3-2-1M8 2.25l3.75 2v4L8 10.25l-3.75-2v-4zM4.25 4.25l3.75 2',
    solid: 'M8 6.25l3.75-2v4L8 10.25z',
  },
  plot: {
    line: 'M3 4.5l9.5-2L13 13H3z',
    solid: 'M1.5 3h3v3h-3zM11 1h3v3h-3zM11.5 11.5h3v3h-3zM1.5 11.5h3v3h-3z',
  },
  building: {
    line: 'M3.75 14V1.75h8.5V14M1 14.25h14',
    solid: 'M6 4.5h4v2H6zM6 8.5h4v2H6z',
  },
  floor: { line: 'M8 3.75l5.25 3L8 9.75l-5.25-3zM2.75 9.75l5.25 3 5.25-3' },
  'floor-add': { line: 'M8 7.75l5.25 3L8 13.75l-5.25-3zM8 1v5.5M5.25 3.75h5.5' },
  'floor-above': { line: 'M8 8.25l5.25 3L8 14.25l-5.25-3zM8 7V2M5 4.75l3-3 3 3' },
  'floor-below': { line: 'M8 1.75l5.25 3L8 7.75l-5.25-3zM8 9v5M5 11.25l3 3 3-3' },
  basement: { line: 'M4.75 5V1.75h6.5V5M1 5.75h14', solid: 'M4 7.5h8v7H4z' },
  room: { solid: 'M1 1h14v14h-4v-2.5h1.5v-9h-9v9H5V15H1z' },
  wall: { line: 'M8.75 14V8.75H14', solid: 'M2 2h12v4H6v8H2z' },
  door: {
    line: 'M3.75 12V2.75A9.25 9.25 0 0 1 13 12',
    solid: 'M1 12h3.5v3H1zM12 12h3v3h-3z',
  },
  window: { line: 'M4 4.75h8M4 8h8M4 11.25h8', solid: 'M1 4h3v8H1zM12 4h3v8h-3z' },
  stairs: {
    line: 'M1.75 1.75h6.5v12.5h-6.5zM1.75 4.75h6.5M1.75 8h6.5M1.75 11.25h6.5M12.25 14V3M10 5l2.25-2.25L14.5 5',
  },
  ramp: { line: 'M3 8l7-4M7.1 3.2L10 4l-.8 2.9', solid: 'M1 13.5l14-8v8z' },
  slab: {
    line: 'M8 2.75l5.25 3L8 8.75l-5.25-3z',
    solid: 'M1.75 7.5L8 11l6.25-3.5v3.25L8 14.25l-6.25-3.5z',
  },
  void: { line: 'M2.75 2.75h10.5v10.5H2.75zM3 3l10 10M13 3L3 13' },
  column: { line: 'M8 1v2.5M8 12.5V15M1 8h2.5M12.5 8H15', solid: 'M5 5h6v6H5z' },
  roof: { line: 'M3.75 10.5v3.75h8.5V10.5', solid: 'M8 2l7 6v3.5l-7-6-7 6V8z' },
  canopy: { line: 'M4 6.75h11M4 2.5l8.5 4', solid: 'M1 1h3v14H1z' },
  balcony: { line: 'M4 4.75h10.25V10M8.75 5v5', solid: 'M1 1h3v14H1zM4 10h11v2.5H4z' },
  parapet: { line: 'M1 2.25h5.5M2.75 12.5V15', solid: 'M2 4h3.5v5H15v3.5H2z' },
  railing: {
    line: 'M2.75 4.5V13M6.25 4.5V13M9.75 4.5V13M13.25 4.5V13M1 13.25h14',
    solid: 'M1 2h14v2.5H1z',
  },
  screen: { line: 'M1 2.75h14M1 13.25h14M2.5 11l3-6M6.5 11l3-6M10.5 11l3-6' },
  solar: { line: 'M4.25 3.75h9.5l-2 8.5h-9.5zM3.25 8h9.5M9 3.75l-2 8.5' },
} satisfies Record<string, Drawing>;

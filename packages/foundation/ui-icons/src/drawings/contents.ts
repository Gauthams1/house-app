import type { Drawing } from './drawing';
/** The plot around the house and what stands in its rooms. */
export const contents = {
  boundary: {
    line: 'M1.75 1.75h7.5M10.75 1.75h2M14.25 1.75v7.5M14.25 10.75v2M14.25 14.25h-7.5M5.25 14.25h-2M1.75 14.25v-7.5M1.75 5.25v-2',
    solid: 'M5.5 5.5h5v5h-5z',
  },
  gate: {
    line: 'M3.5 5.75h9M3.5 11.75h9M3.5 11.75l9-6',
    solid: 'M1 3h2.5v11H1zM12.5 3H15v11h-2.5z',
  },
  path: { solid: 'M3 12h5v2.5H3zM8 8.5h5V11H8zM3 5h5v2.5H3zM8 1.5h5V4H8z' },
  lawn: { line: 'M1 13.25h14M8 13V4.5M8 13L4 7M8 13l4-6' },
  planting: {
    line: 'M8 15V7M8 10.75c0-3.5 2-5.5 5.75-5.5 0 3.5-2 5.5-5.75 5.5z',
    solid: 'M8 8c0-4-2.5-6-6.5-6C1.5 6 4 8 8 8z',
  },
  light: {
    line: 'M8 1v4M8 11.5v3M4 11.5L2.5 14M12 11.5l1.5 2.5',
    solid: 'M5 5h6l3 5H2z',
  },
  apron: { line: 'M14.25 1v13.25H1M9 4.75h5M4.75 9v5M9 9l5 5', solid: 'M1 1h8v8H1z' },
  retaining: { line: 'M1 3.75h5M9 8.75h6', solid: 'M6 2h3v9h5v3H3v-3h3z' },
  furniture: { line: 'M4 12.25h8M8 6.5V12', solid: 'M1 3h14v10h-3V6.5H4V13H1z' },
  vehicle: {
    line: 'M4.75 1.75h6.5l1 2v10.5h-8.5V3.75zM1.5 6.25H3M13 6.25h1.5',
    solid: 'M5 5h6l-.75 2.5h-4.5zM5.5 11h5v1.5h-5z',
  },
  finish: { line: 'M12 3.75h2.25v4.5h-6.5V10', solid: 'M2 2h10v4H2zM6.5 10H9v5H6.5z' },
  bath: { line: 'M1.75 2.75h12.5v10.5H1.75zM4.75 5.75H9a2.25 2.25 0 0 1 0 4.5H4.75z' },
  kitchen: {
    line: 'M2.75 1.75h10.5v12.5H2.75zM2.75 5.75h10.5',
    solid: 'M5 3.25h1.5v1H5zM9.5 3.25H11v1H9.5zM5 8h6v3.5H5z',
  },
  decor: { line: 'M8 8V1.5M8 6L4.5 2.5M8 6l3.5-3.5', solid: 'M5 8h6l1 3-1.5 4h-5L4 11z' },
  services: { line: 'M5.75 1v4M10.25 1v4M8 11v4', solid: 'M3 5h10v3.5L10 12H6L3 8.5z' },
  environment: {
    line: 'M1 13.25h14M2.25 13L6.5 6l4.25 7M9.25 10.5L11 8l3 5',
    solid: 'M12 1.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  },
  group: { line: 'M1.75 1.75h12.5v12.5H1.75z', solid: 'M4 4h4v4H4zM8 8h4v4H8z' },
  unassigned: {
    line: 'M2.75 4.25v-1.5h1.5M6.5 2.75h3M11.75 2.75h1.5v1.5M13.25 6.5v3M13.25 11.75v1.5h-1.5M9.5 13.25h-3M4.25 13.25h-1.5v-1.5M2.75 9.5v-3',
    solid: 'M6.5 6.5h3v3h-3z',
  },
  frame: {
    line: 'M1.75 1.75h12.5v12.5H1.75zM5.25 5.25h5.5v5.5h-5.5zM2 2l3 3M14 2l-3 3M14 14l-3-3M2 14l3-3',
  },
  hierarchy: {
    line: 'M3.75 5v8.25h5.75M3.75 7.75h5.75',
    solid: 'M1.5 1h5v4h-5zM9.5 6H15v3.5H9.5zM9.5 11.5H15V15H9.5z',
  },
  sheet: { line: 'M1.75 2.75h12.5v10.5H1.75zM4 5.75h5', solid: 'M9 9h5v4H9z' },
  people: {
    line: 'M10 2.75a2.25 2.25 0 0 1 0 4.5M10.5 9.25h1.75l2 2.5V14',
    solid: 'M3 4.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0zM1 14v-2.5L3 8.5h5l2 3V14z',
  },
} satisfies Record<string, Drawing>;

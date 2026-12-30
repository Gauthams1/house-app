import type { Drawing } from './drawing';
/** What you do to the design. */
export const actions = {
  build: { solid: 'M3 2h8l3 3v1.5H3zM6.5 6.5H9V15H6.5z' },
  undo: { line: 'M5.5 2L2.25 5.25 5.5 8.5M2.5 5.25H9a4.25 4.25 0 0 1 0 8.5H5' },
  redo: { line: 'M10.5 2l3.25 3.25L10.5 8.5M13.5 5.25H7a4.25 4.25 0 0 0 0 8.5h4' },
  add: { line: 'M7.75 2v11.5M2 7.75h11.5' },
  close: { line: 'M3 3l10 10M13 3L3 13' },
  check: { line: 'M2 8.5l4 4 8-9' },
  edit: { line: 'M2.75 13.25L3.5 10l7.25-7.25 2.5 2.5L6 12.5z', solid: 'M2 14l1-4 3 3z' },
  delete: {
    line: 'M2 3.75h12M5.75 3.5V1.75h4.5V3.5M3.75 4v10.25h8.5V4M6.75 6.5V12M9.25 6.5V12',
  },
  restore: {
    line: 'M2 3.75h12M5.75 3.5V1.75h4.5V3.5M3.75 4v10.25h8.5V4M8 12.25V6.5M5.9 8.35L8 6.25l2.1 2.1',
  },
  duplicate: {
    line: 'M3.5 10.25H1.75v-8.5h8.5V3.5M5.75 5.75h8.5v8.5h-8.5zM10 7.75v4.5M7.75 10h4.5',
  },
  rotate: {
    line: 'M1.75 8.25h5.5v5.5h-5.5zM5 3.75a7.25 7.25 0 0 1 7.25 7.25v1.5M9.5 10l2.75 2.75L15 10',
  },
  move: {
    line: 'M7.75 2v11.5M2 7.75h11.5M5.5 4l2.25-2.25L10 4M5.5 11.5l2.25 2.25L10 11.5M4 5.5L1.75 7.75 4 10M11.5 5.5l2.25 2.25L11.5 10',
  },
  copy: { line: 'M4 11.25H2.75v-9.5h7.5V3M5.75 4.75h7.5v9.5h-7.5z' },
  rename: { line: 'M8.5 4.75H1.75v6.5H8.5M11.75 1.75v12.5M9.5 1.75H14M9.5 14.25H14' },
  lock: { line: 'M5.25 7V4.5a2.75 2.75 0 0 1 5.5 0V7', solid: 'M3 7h10v7.5H3z' },
  key: {
    line: 'M1.75 7.75a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM7.75 7.75H15M10.75 7.75V11M13.75 7.75V12',
  },
  filter: { line: 'M2.75 2.75h10.5l-4 5.25v5.5l-2.5-1.75V8z' },
  find: { line: 'M1.75 6.75a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM10.25 10.25l4.25 4.25' },
  favourite: {
    line: 'M8 3.25L9.53 6.4l3.46.48-2.52 2.42.62 3.45L8 11.1l-3.09 1.65.62-3.45-2.52-2.42 3.46-.48z',
  },
  'favourite-on': {
    solid:
      'M8 1.5l2.03 4.21 4.6.64-3.35 3.22.82 4.57L8 11.95l-4.1 2.19.82-4.57-3.35-3.22 4.6-.64z',
  },
  open: { line: 'M1.75 13.25V2.75h4.5l1.5 2h5.5v2.5M1.75 13.25l2.5-6h9.75l-2.25 6z' },
  save: { line: 'M1.75 1.75h10l2.5 2.5v10H1.75z', solid: 'M5 2h5v3.5H5zM4.5 9h7v5h-7z' },
  'save-as': {
    line: 'M7.5 14.25H1.75V1.75h10l2.5 2.5V7M11.75 9v5.5M9 11.75h5.5',
    solid: 'M5 2h5v3.5H5z',
  },
  import: { line: 'M7 1.75h6.75v12H7M1 7.75h8.5M6.5 4.5l3.25 3.25L6.5 11' },
  export: { line: 'M8.5 1.75H1.75v12H8.5M5 7.75h8.5M10.5 4.5l3.25 3.25L10.5 11' },
  file: { line: 'M3.75 1.75h5.5l3 3v9.5h-8.5zM8.75 2v3.25H12' },
  folder: { line: 'M1.75 13.25V2.75h4.5l1.5 2h6.5v8.5z' },
  download: { line: 'M7.75 1v9M4.25 7l3.5 3.5L11.25 7M2 13.75h11.5' },
  refresh: { line: 'M13 5.1A5.75 5.75 0 1 0 13.4 9.97M13.25 1.5v4h-4' },
  play: { solid: 'M4 2l10 6-10 6z' },
  stop: { solid: 'M3 3h10v10H3z' },
  'link-out': { line: 'M6.5 2.75H2.75v10.5h10.5V9.5M7 9l6-6M9 2.75h4.25V7' },
  printer: {
    line: 'M4.75 5V1.75h6.5V5M4.25 9v5.25h7.5V9',
    solid: 'M1 5h14v7h-2.5V9h-9v3H1z',
  },
} satisfies Record<string, Drawing>;

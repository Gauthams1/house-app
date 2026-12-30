import type { Drawing } from './drawing';
/** Ways of looking, panels and the state of things. */
export const views = {
  library: {
    line: 'M6.75 13.5V2.75h2V13.5M1 14.25h14',
    solid: 'M2 3h3v10.5H2zM10.5 4L13 3.3l2 9.5-2.5.7z',
  },
  selection: { solid: 'M3 1l10.5 8H8.7l2.3 5-2.3 1-2.3-5L3 13z' },
  issues: { line: 'M3.75 1v14', solid: 'M4.5 2H14l-3 3.25 3 3.25H4.5z' },
  assistant: {
    line: 'M1.75 2.75h12.5v8.5H7.5l-2.75 2.5v-2.5h-3z',
    solid: 'M8 3.75L9 6l2.25 1L9 8l-1 2.25L7 8 4.75 7 7 6z',
  },
  history: { line: 'M3 5.1A5.75 5.75 0 1 1 2.6 9.97M2.75 1.5v4h3.5M7.75 4.5v4H11' },
  review: {
    line: 'M1.5 8C3 5 5.3 3.75 8 3.75S13 5 14.5 8C13 11 10.7 12.25 8 12.25S3 11 1.5 8z',
    solid: 'M5.75 8a2.25 2.25 0 1 0 4.5 0a2.25 2.25 0 1 0 -4.5 0z',
  },
  more: { solid: 'M2 7h2v2H2zM7 7h2v2H7zM12 7h2v2h-2z' },
  menu: { line: 'M2 3.75h12M2 7.75h12M2 11.75h12' },
  orbit: {
    line: 'M4.5 10.19A6.25 3.25 0 1 1 9 10.71M10.75 8.6L8.5 10.7l2.25 2.1',
    solid: 'M5.5 2h4v6.5h-4z',
  },
  plan: { line: 'M7.75 4v5M7.75 8.25H13', cut: 'M1 2h14v12H1zM3 4v8h10V4z' },
  three: {
    line: 'M8 1.75l5.25 3v6.5L8 14.25l-5.25-3v-6.5zM2.75 4.75L8 7.75l5.25-3M8 7.75v6.5',
  },
  'zoom-in': {
    line: 'M1.75 6.75a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM10.25 10.25l4.25 4.25M6.75 4v5.5M4 6.75h5.5',
  },
  'zoom-out': {
    line: 'M1.75 6.75a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM10.25 10.25l4.25 4.25M4 6.75h5.5',
  },
  fit: {
    line: 'M1.75 5V1.75H5M11 1.75h3.25V5M14.25 11v3.25H11M5 14.25H1.75V11',
    solid: 'M8 4l4 3.5V12H4V7.5z',
  },
  'fit-plot': {
    line: 'M1.75 5V1.75H5M11 1.75h3.25V5M14.25 11v3.25H11M5 14.25H1.75V11M5.25 5.25h5.5v5.5h-5.5z',
  },
  full: { line: 'M9.5 1.75h4.75V6.5M14 2L9.25 6.75M6.5 14.25H1.75V9.5M2 14l4.75-4.75' },
  names: { line: 'M1.75 3.75h8.5L14 8l-3.75 4.25h-8.5z', solid: 'M4 7h2v2H4z' },
  dimensions: {
    line: 'M1.75 2v12M14.25 2v12M5 7.75h6',
    solid: 'M2.5 7.75L6 5v5.5zM13.5 7.75L10 5v5.5z',
  },
  grid: { line: 'M1 5.25h14M1 10.75h14M5.25 1v14M10.75 1v14' },
  north: { solid: 'M8 1l3.5 5.5h-7zM4 8h1.9l4.2 4.6V8H12v7h-1.9l-4.2-4.6V15H4z' },
  render: {
    line: 'M1.75 2.75h12.5v10.5H1.75z',
    solid: 'M4 12.5V9l3-2.5L10 9v3.5zM10.5 5H12v1.5h-1.5z',
  },
  camera: {
    line: 'M1.75 4.75h3l1.25-2h4l1.25 2h3v8.5H1.75zM5.75 8.75a2.25 2.25 0 1 0 4.5 0a2.25 2.25 0 1 0 -4.5 0z',
  },
  help: {
    line: 'M4.75 5.5V5a3.25 3.25 0 0 1 6.5 0C11.25 7.25 8 7.5 8 10.25',
    solid: 'M7 12.5h2v2H7z',
  },
  info: { line: 'M5.5 6.75h2.75V13M5 13.25h6.5', solid: 'M7 2h2v2H7z' },
  warning: { line: 'M8 2.25l6 11H2zM8 5.75v3.5', solid: 'M7.25 10.25h1.5v1.5h-1.5z' },
  sun: {
    line: 'M8 1v2.5M8 12.5V15M1 8h2.5M12.5 8H15M3.05 3.05L4.8 4.8M11.2 11.2l1.75 1.75M12.95 3.05L11.2 4.8M4.8 11.2l-1.75 1.75',
    solid: 'M5 8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
  },
  moon: { solid: 'M14 9.75A6.25 6.25 0 1 1 6.25 2 5.5 5.5 0 0 0 14 9.75z' },
  system: { line: 'M1.75 2.75h12.5v8.5H1.75zM8 11.5v2M5 13.75h6' },
  settings: {
    cut: 'M6.6 3V1h2.8v2l1.15.47 1.41-1.41 1.98 1.98-1.41 1.41L13 6.6h2v2.8h-2l-.47 1.15 1.41 1.41-1.98 1.98-1.41-1.41L9.4 13v2H6.6v-2l-1.15-.47-1.41 1.41-1.98-1.98 1.41-1.41L3 9.4H1V6.6h2l.47-1.15-1.41-1.41 1.98-1.98 1.41 1.41zM8 5.25a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5z',
  },
  'tray-left': { line: 'M1.75 2.75h12.5v10.5H1.75z', solid: 'M2 3h4.5v10H2z' },
  'tray-right': { line: 'M1.75 2.75h12.5v10.5H1.75z', solid: 'M9.5 3H14v10H9.5z' },
  dock: { line: 'M1 7.75h8.5M6.5 4.5l3.25 3.25L6.5 11', solid: 'M12 2h3v11.5h-3z' },
  float: { line: 'M1.75 2.75h12.5v10.5H1.75z', solid: 'M7 5.5h5V11H7z' },
  hide: {
    line: 'M1.5 8C3 5 5.3 3.75 8 3.75S13 5 14.5 8C13 11 10.7 12.25 8 12.25S3 11 1.5 8zM2.5 13.5l11-11',
  },
  'chevron-down': { line: 'M3.5 5.5L8 10l4.5-4.5' },
  'chevron-right': { line: 'M5.5 3.5L10 8l-4.5 4.5' },
  'chevron-up': { line: 'M3.5 10.5L8 6l4.5 4.5' },
  'arrow-right': { line: 'M2 7.75h11M9 3.5l4.25 4.25L9 12' },
  terminal: { line: 'M1.75 2.75h12.5v10.5H1.75zM4.25 5.5l2.5 2.5-2.5 2.5M8 10.25h4' },
  keyboard: {
    line: 'M1.75 3.75h12.5v8.5H1.75z',
    solid: 'M4 6h1.5v1.5H4zM7.25 6h1.5v1.5h-1.5zM10.5 6H12v1.5h-1.5zM5 9h6v1.5H5z',
  },
  shield: {
    line: 'M8 1.75l5.25 2V8c0 3-2 5-5.25 6.25C4.75 13 2.75 11 2.75 8V3.75z',
    solid: 'M8 2l5 2v4c0 2.75-2 4.75-5 6z',
  },
  gauge: { line: 'M1.75 12.25V11a6.25 6.25 0 0 1 12.5 0v1.25zM8 12l3-4.5' },
  ruler: { line: 'M1.75 4.75h12.5v6.5H1.75zM4.75 5v2.5M7.75 5v4M10.75 5v2.5' },
} satisfies Record<string, Drawing>;

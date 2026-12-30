import type { ReactElement } from 'react';
import type { BuildingView } from '@house/scene';
interface Picture {
  /** What the view shows, solid. */
  solid?: string;
  /** What is seen beyond it, light. */
  light?: string;
  line: string;
  /** The solid part lies on top of the lines. */
  top?: true;
}
const pictures: Record<BuildingView, Picture> = {
  exterior: {
    light: 'M30 12h10v12H30z',
    solid: 'M6 8.500h26V11H6zM28 4h14v2.500H28z',
    line: 'M9 11v13.500M42 6.500v18M30 6.500v18M14 15h9v9.500M2 24.750h44',
  },
  cutaway: {
    light: 'M24 12l14 6-14 7-14-7z',
    line: 'M5 12L24 3l19 9v8l-19 8-19-8zM24 3v9M10 18l14-6 14 6',
  },
  interior: {
    light: 'M4 26l11-8h18l11 8z',
    line: 'M4 4h40v22H4zM15 10h18v8H15zM4 4l11 6M44 4L33 10M4 26l11-8M44 26l-11-8',
  },
  section: {
    solid:
      'M8 5h32v2.500H8zM8 14h32v2.500H8zM8 23h32v2.500H8zM8 5h2.500v20H8zM37.500 5H40v20h-2.500z',
    line: 'M25 7.500V14M18 23l8-6.500M1 15.250h7M40 15.250h7',
  },
  site: {
    light: 'M24 3l21 12-21 12L3 15z',
    line: 'M24 3l21 12-21 12L3 15z',
    solid:
      'M24 8l9 5-9 5-9-5zM10 15a2 2 0 1 0 4 0a2 2 0 1 0-4 0M22 22a2 2 0 1 0 4 0a2 2 0 1 0-4 0M35 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    top: true,
  },
  stacked: {
    light: 'M24 1.500l17 6.500-17 6.500L7 8z',
    line: 'M24 1.500l17 6.500-17 6.500L7 8zM7 15l17 6.500L41 15M7 21.500L24 28l17-6.500',
  },
  active: {
    line: 'M11 6l13-4.500L37 6M11 24l13 4.500L37 24',
    solid: 'M24 8l17 7-17 7L7 15z',
  },
  roof: {
    light: 'M24 4l20 10-20 10L4 14z',
    line: 'M24 4l20 10-20 10L4 14zM4 14v4l20 10 20-10v-4',
    solid: 'M23 8l6 3-7 3.500-6-3zM31 12l6 3-7 3.500-6-3z',
    top: true,
  },
};
/** A small drawing of what a view shows, in the line of the icons. */
export function ViewPicture({ view }: { view: BuildingView }): ReactElement {
  const { solid, light, line, top } = pictures[view];
  const filled = solid && <path d={solid} fill="currentColor" />;
  return (
    <svg width="48" height="30" viewBox="0 0 48 30" aria-hidden="true">
      {light && <path d={light} fill="currentColor" opacity="0.3" />}
      {!top && filled}
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {top && filled}
    </svg>
  );
}

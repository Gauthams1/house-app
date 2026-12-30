import type { ReactElement } from 'react';
import type { ToolId } from './tools';
/*
 * Each tool as the drawing shows it, at one size: cast is the shadow, cut the dark
 * section, face what you look down on, line the thin lines.
 */
const pictures: Record<ToolId, [part: 'cast' | 'cut' | 'face' | 'line', path: string][]> =
  {
    room: [
      ['cast', 'M13 8h34v31H13z'],
      ['face', 'M9 4h34v31H9z'],
      ['cut', 'M8 3h36v33H8zM12 7v25h28V7z'],
    ],
    wall: [
      ['cast', 'M8 17h46v5H30v18h-5V22H8z'],
      ['cut', 'M4 13h46v5H27v18h-5V18H4z'],
    ],
    door: [
      ['cast', 'M5 34h12v5H5zM42 34h12v5H42z'],
      ['face', 'M14 32V7a25 25 0 0 1 25 25z'],
      ['cut', 'M2 30h12v5H2zM39 30h13v5H39z'],
      ['line', 'M14 32V7a25 25 0 0 1 25 25'],
    ],
    window: [
      ['cast', 'M5 22h12v8H5zM42 22h13v8H42z'],
      ['face', 'M14 18.5h25v7H14z'],
      ['cut', 'M2 18h12v8H2zM39 18h13v8H39z'],
      ['line', 'M14 18.75h25M14 22h25M14 25.25h25'],
    ],
    stair: [
      ['cast', 'M21 7h20v33H21z'],
      ['face', 'M17 3h20v33H17z'],
      ['line', 'M17.75 3.75h18.5v31.5h-18.5zM17 9h20M17 15h20M17 21h20M17 27h20'],
      ['line', 'M27 33V7m-4 4 4-4 4 4'],
    ],
    ramp: [
      ['cast', 'M8 34l42-22v22z'],
      ['cut', 'M4 32L46 9v23z'],
      ['line', 'M10 21L30 10m-7-1.5 7 1.5-2.5 6.5'],
    ],
  };
export function ToolPicture({ tool }: { tool: ToolId }): ReactElement {
  return (
    <svg className="build-picture" viewBox="0 0 56 42" aria-hidden="true">
      {pictures[tool].map(([part, path]) => (
        <path key={path} className={part} fillRule="evenodd" d={path} />
      ))}
    </svg>
  );
}

import { worldPoint } from '@house/project-model';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { usePreferences, areaLabel } from '@house/editor-react';
export function PlanRoomLabels({
  elements,
  scale,
  selected,
}: {
  elements: Element[];
  scale: number;
  selected: string;
}): ReactElement | null {
  const preferences = usePreferences();
  if (!preferences.showLabels) return null;
  return (
    <g pointerEvents="none">
      {elements
        .filter((e): boolean => e.kind === 'room' && (scale >= 0.3 || e.id === selected))
        .map((e): ReactElement => (
          <RoomLabel
            key={e.id}
            room={e}
            scale={scale}
            area={areaLabel(e.width * e.depth, preferences)}
          />
        ))}
    </g>
  );
}
function RoomLabel({
  room: e,
  scale,
  area,
}: {
  room: Element;
  scale: number;
  area: string;
}): ReactElement {
  const lines = labelLines(e.name, Math.max(9, Math.min(22, Math.floor(e.width * 3.5))));
  const center = worldPoint(e, { x: e.width / 2, y: e.depth / 2 });
  const font = 13 / Math.max(0.1, scale);
  const width =
    (Math.max(...lines.map((l): number => l.length), area.length) * 0.55 + 1) * font;
  const height = (lines.length + 1.5) * font;
  // Text sits on its baseline, so the block needs a shift to look centred on the plate.
  const baseline = font * 0.36;
  return (
    <g
      transform={`translate(${String(center.x * 50)} ${String(center.y * 50)})`}
      style={{ fill: 'var(--fg)' }}
    >
      <LabelPlate width={width} height={height} font={font} />
      {lines.map((line, i): ReactElement => (
        <text
          key={line}
          x={0}
          y={(i - lines.length / 2) * font + baseline}
          textAnchor="middle"
          style={{ fontSize: font }}
        >
          {line}
        </text>
      ))}
      <text
        x={0}
        y={(lines.length / 2) * font + baseline}
        textAnchor="middle"
        style={{ fontSize: font * 0.8 }}
      >
        {area}
      </text>
    </g>
  );
}
function LabelPlate({
  width,
  height,
  font,
}: Record<'width' | 'height' | 'font', number>): ReactElement {
  return (
    <rect
      x={-width / 2}
      y={-height / 2}
      width={width}
      height={height}
      rx={font * 0.12}
      style={{ fill: 'var(--surface)', stroke: 'none', opacity: 0.94 }}
    />
  );
}
function labelLines(name: string, max: number): string[] {
  const words = name.split(' ');
  const lines = [''];
  for (const word of words) {
    const last = lines.length - 1;
    if ((lines[last]?.length ?? 0) + word.length > max && lines[last]) lines.push(word);
    else lines[last] = `${lines[last] ?? ''} ${word}`.trim();
  }
  return lines.slice(0, 2);
}

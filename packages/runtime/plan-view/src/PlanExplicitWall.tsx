import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { explicitWallParts } from '@house/project-model';
import { useVisibleWorkspace } from '@house/editor-react';
export function PlanExplicitWall({ wall }: { wall: Element }): ReactElement {
  const { elements } = useVisibleWorkspace();
  return (
    <>
      {explicitWallParts(wall, elements)
        .filter((p) => p.bottom === 0)
        .map((p, i) => (
          <rect
            key={i}
            x={p.start * 50}
            y={-wall.depth * 25}
            width={p.length * 50}
            height={wall.depth * 50}
          />
        ))}
    </>
  );
}

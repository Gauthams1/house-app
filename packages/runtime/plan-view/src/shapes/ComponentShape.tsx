import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { isExplicitWall } from '@house/project-model';
import { floorFinish } from './floor-finish';
import { hatchId } from './FloorPatterns';
import { cutState, isSurface } from './plan-layer';
import { SymbolShape } from './SymbolShape';
/** Drawn from its real height: walked on, cut through, or overhead. */
export function ComponentShape({
  element: e,
  prefix,
}: {
  element: Element;
  prefix: string;
}): ReactElement {
  const type = e.architecture?.type;
  if (type === 'planting' || type === 'light' || type === 'solar')
    return <SymbolShape element={e} />;
  const size = { width: e.width * 50, height: e.depth * 50 };
  if (isSurface(e))
    return (
      <rect
        className="surface"
        fill={`url(#${hatchId(prefix, surfaceFinish(e))})`}
        {...size}
      />
    );
  // A wall runs along its centre line; everything else starts at its corner.
  const y = isExplicitWall(e) ? -size.height / 2 : 0;
  return <rect className={type === 'gate' ? 'gate' : cutState(e)} y={y} {...size} />;
}
function surfaceFinish(e: Element): ReturnType<typeof floorFinish> {
  return e.architecture?.type === 'lawn' ? 'grass' : floorFinish(e.material);
}

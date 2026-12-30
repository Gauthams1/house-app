import { EmptyPlot, HouseModel } from '@house/plan-view';
import type { ProjectFile } from '@house/project-model';
import type { ReactElement } from 'react';
interface Props {
  file: ProjectFile;
  /** With its plot and garden. */
  site?: boolean;
  detailed?: boolean;
}
/** A project as a model. Before there is a room, only its plot is outlined. */
export function ProjectModel({ file, site, detailed }: Props): ReactElement {
  const { elements, building } = file;
  if (!elements.some((e) => e.kind === 'room'))
    return <EmptyPlot width={building?.plot.width} depth={building?.plot.depth} />;
  return (
    <HouseModel elements={elements} building={building} site={site} detailed={detailed} />
  );
}

import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { ToolPicture } from './ToolPicture';
import { tools } from './tools';
import type { BuildTools } from './useBuildTools';
interface Props {
  build: BuildTools;
  disabled: boolean;
}
/** The six tools you reach for most, as pictures of what they draw. */
export function ToolTiles({ build, disabled }: Props): ReactElement {
  return (
    <div className="build-tools" role="group" aria-label="Tools">
      {tools.map(({ id, name }) => (
        <Button
          key={id}
          variant="ghost"
          className="build-tool"
          data-tool={id}
          disabled={disabled}
          aria-pressed={build.chosen === id}
          {...build.source(id)}
        >
          <ToolPicture tool={id} />
          {name}
        </Button>
      ))}
    </div>
  );
}

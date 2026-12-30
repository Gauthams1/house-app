import type { ReactElement } from 'react';
import { handSource } from '@house/editor-react';
import { partNames } from '@house/editor-state';
import type { PartType } from '@house/editor-state';
import { Button, Icon } from '@house/ui';
import { partPiece, partTypes } from './tools';
interface Props {
  /** The part that is in hand. */
  held: PartType | undefined;
  disabled: boolean;
}
/** Every other part of a house and its plot. */
export function PartGrid({ held, disabled }: Props): ReactElement {
  return (
    <div className="build-parts" role="group" aria-label="Elements">
      {partTypes.map((type) => (
        <Button
          key={type}
          variant="ghost"
          className="build-part"
          disabled={disabled}
          aria-pressed={held === type}
          {...handSource(() => partPiece(type), held === type)}
        >
          <Icon name={type} />
          {partNames[type]}
        </Button>
      ))}
    </div>
  );
}

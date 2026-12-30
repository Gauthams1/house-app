import type { ReactElement, ReactNode } from 'react';
import { focusCanvas, usePanelController } from '@house/panel-system';
import { IconButton } from '@house/ui';
interface Props {
  /** Controls at the left end, such as Orbit and Move. */
  lead?: ReactNode;
  /** What you can do now, in one short sentence. It shows only when all of it fits. */
  hint?: string | undefined;
  /** Controls at the right end. */
  children?: ReactNode;
}
/** The strip under a drawing: a hint, the controls of that drawing, then full canvas. */
export function DrawingStrip({ lead, hint, children }: Props): ReactElement {
  const { focused, toggleFocus } = usePanelController();
  return (
    <div className="drawing-strip" role="group" aria-label="Drawing controls">
      {lead}
      <p className="drawing-hint" role="status">
        <span>{hint}</span>
      </p>
      {children}
      <IconButton
        icon="full"
        label={focused ? 'Leave full canvas' : 'Full canvas'}
        aria-pressed={focused}
        onClick={(): void => {
          toggleFocus();
          focusCanvas();
        }}
      />
    </div>
  );
}

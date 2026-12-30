import type { ReactElement, ReactNode } from 'react';
import { usePanelController } from '@house/panel-system';
import { Button, Icon, IconButton } from '@house/ui';
import { useShell } from '../composition/ShellContext';
interface Props {
  /** Controls at the left end, such as Orbit and Move. */
  lead?: ReactNode;
  /** What you can do now, in one short sentence. It shows only when all of it fits. */
  hint?: string | undefined;
  /** Controls at the right end. */
  children?: ReactNode;
}
/** The strip under a drawing: a hint, the controls of that drawing, help and full canvas. */
export function DrawingStrip({ lead, hint, children }: Props): ReactElement {
  const { showGestures } = useShell();
  return (
    <div className="drawing-strip" role="group" aria-label="Drawing controls">
      {lead}
      <p className="drawing-hint" role="status">
        <span>{hint}</span>
      </p>
      {children}
      <IconButton
        icon="help"
        label="Gestures and shortcuts"
        title="Gestures and shortcuts (?)"
        aria-haspopup="dialog"
        onClick={showGestures}
      />
      <FullCanvas />
    </div>
  );
}
/** One button for both ways, so that it keeps the focus. */
function FullCanvas(): ReactElement {
  const { focused, toggleFocus } = usePanelController();
  const label = focused ? 'Leave full canvas' : 'Full canvas';
  return (
    <Button
      type="button"
      variant="ghost"
      size={focused ? 'default' : 'icon'}
      aria-label={label}
      title={focused ? `${label} (Escape)` : label}
      onClick={toggleFocus}
    >
      {focused ? label : <Icon name="full" />}
    </Button>
  );
}

import type { ReactElement } from 'react';
import { Button, Problem } from '@house/ui';
import { impactText } from './command-preview';
import type { StagedCommand } from './useCommandPreview';
interface Props {
  staged: StagedCommand;
  /** Said instead of the reason of the model when the command cannot be applied. */
  refused?: string;
}
function bringIntoView(node: HTMLElement | null): void {
  node?.scrollIntoView({ block: 'nearest' });
}
/** What a staged command would change, with Apply and Cancel. */
export function Impact({ staged, refused }: Props): ReactElement | null {
  const { preview, stale, apply, cancel } = staged;
  if (!preview) return null;
  const { changes } = preview;
  const problem = preview.problem && (refused ?? preview.problem);
  const blocked = stale || Boolean(problem) || !changes.length;
  return (
    <div ref={bringIntoView} className="sel-impact">
      {!problem && <p role="status">{impactText(changes)}</p>}
      <Problem text={stale ? 'The model changed. Preview it again.' : problem} />
      <div className="sel-actions">
        <Button variant="default" disabled={blocked} onClick={apply}>
          Apply
        </Button>
        <Button variant="outline" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

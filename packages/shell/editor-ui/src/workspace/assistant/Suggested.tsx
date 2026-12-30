import { useId } from 'react';
import type { ReactElement } from 'react';
import { lengthLabel, usePreferences } from '@house/editor-react';
import { Button, Problem } from '@house/ui';
import { movedValues, moveFormat } from './sofa-move';
import type { SofaMove } from './sofa-move';
import type { SofaSample } from './useSofaSample';
interface Props {
  sample: SofaSample;
  move: SofaMove;
  apply: () => void;
  reject: () => void;
}
/** What would move and where to, waiting for yes or no. */
export function Suggested({ sample, move, apply, reject }: Props): ReactElement {
  const { stale, problem } = sample;
  const title = useId();
  return (
    <div data-next role="group" aria-labelledby={title} tabIndex={-1}>
      <h4 id={title}>Move {move.before.name}</h4>
      <p className="assist-note">{move.room}</p>
      <Changes move={move} />
      {stale && (
        <p className="assist-changed" role="alert">
          The model changed. Reject and preview again.
        </p>
      )}
      <Problem text={problem} />
      <div className="assist-actions">
        <Button variant={stale ? 'outline' : 'default'} disabled={stale} onClick={apply}>
          Apply
        </Button>
        <Button variant="outline" onClick={reject}>
          Reject
        </Button>
      </div>
    </div>
  );
}
function Changes({ move }: { move: SofaMove }): ReactElement {
  const format = moveFormat(usePreferences());
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Property</th>
          <th scope="col">Before</th>
          <th scope="col">After</th>
        </tr>
      </thead>
      <tbody>
        {movedValues(move).map(({ label, before, after }) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{lengthLabel(before, format)}</td>
            <td>{lengthLabel(after, format)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

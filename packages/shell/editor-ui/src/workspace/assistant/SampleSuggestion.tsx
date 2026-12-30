import { useId, useRef } from 'react';
import type { ReactElement } from 'react';
import { lengthLabel, usePreferences, useWorkspace } from '@house/editor-react';
import { Button, Problem } from '@house/ui';
import { movedValues, moveFormat } from './sofa-move';
import type { SofaMove } from './sofa-move';
import { useSofaSample } from './suggestion';
import type { SofaSample } from './suggestion';
/** The pressed button is gone, so the focus goes on to what took its place. */
function focusNext(section: HTMLElement | null): void {
  requestAnimationFrame(() => {
    const next = section?.querySelector<HTMLElement>('[data-next]:not(:disabled)');
    (next ?? section)?.focus();
  });
}
/** A built-in example of what an assistant can suggest: a sofa that moves by 0.50 m. */
export function SampleSuggestion(): ReactElement {
  const sample = useSofaSample();
  const { move, next, note } = sample;
  const title = useId();
  const section = useRef<HTMLElement>(null);
  const then = (step: () => void) => (): void => {
    step();
    focusNext(section.current);
  };
  return (
    <section ref={section} aria-labelledby={title} tabIndex={-1}>
      <h3 id={title}>Sample suggestion</h3>
      <p className="assist-note">A built-in demo, not a live assistant.</p>
      {move ? (
        <Suggested
          sample={sample}
          move={move}
          apply={then(sample.apply)}
          reject={then(sample.reject)}
        />
      ) : (
        <Start next={next} preview={then(sample.preview)} />
      )}
      <p className="assist-note" role="status">
        {note}
      </p>
    </section>
  );
}
interface StartProps {
  next: SofaMove | undefined;
  preview: () => void;
}
function Start({ next, preview }: StartProps): ReactElement {
  const { readOnly } = useWorkspace();
  return (
    <>
      <div className="assist-actions">
        <Button data-next variant="outline" disabled={!next} onClick={preview}>
          Preview {next?.piece ?? 'sofa'} arrangement
        </Button>
      </div>
      {!next && (
        <p className="assist-note">
          {readOnly
            ? 'Reviewers can’t change the model.'
            : 'This project has no sofa or chair with free space beside it.'}
        </p>
      )}
    </>
  );
}
interface SuggestedProps {
  sample: SofaSample;
  move: SofaMove;
  apply: () => void;
  reject: () => void;
}
/** What would move and where to, waiting for yes or no. */
function Suggested({ sample, move, apply, reject }: SuggestedProps): ReactElement {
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

import { useId, useRef } from 'react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { Button } from '@house/ui';
import type { SofaMove } from './sofa-move';
import { Suggested } from './Suggested';
import { useSofaSample } from './useSofaSample';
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

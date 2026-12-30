import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button, Checkbox, Separator } from '@house/ui';
import { Result } from '../../layout/Result';
import { Hint } from '../../layout/Section';
import type { Family, SampleProps } from './family';
/** The same family twice, side by side: in light and in dark. */
export function ComponentResult({ family }: { family: Family }): ReactElement {
  return (
    <Result>
      <div className="component-columns">
        <Column family={family} theme="light" />
        <Column family={family} theme="dark" />
      </div>
    </Result>
  );
}
interface Props {
  family: Family;
  theme: SampleProps['theme'];
}
const fresh = { disabled: false, count: 0, round: 0 };
function Column({ family, theme }: Props): ReactElement {
  const [{ disabled, count, round }, setState] = useState(fresh);
  const { name, parts, still, Sample } = family;
  const title = theme === 'light' ? 'Light' : 'Dark';
  const act = (): void => {
    setState((before) => ({ ...before, count: before.count + 1 }));
  };
  return (
    <section data-theme={theme} aria-label={title}>
      <h2>{title}</h2>
      <Hint>{name}</Hint>
      <fieldset
        className="component-sample"
        aria-label={name}
        key={round}
        disabled={disabled}
        onChange={act}
      >
        <Sample disabled={disabled} theme={theme} act={act} />
      </fieldset>
      {(parts || !still) && <Separator />}
      {!still && (
        <Trial
          disabled={disabled}
          count={count}
          disable={(on): void => {
            setState((before) => ({ ...before, disabled: on }));
          }}
          reset={(): void => {
            setState({ ...fresh, round: round + 1 });
          }}
        />
      )}
      {parts && <code>{parts}</code>}
      {!still && <Hint>Tab to focus. Enter or Space to activate.</Hint>}
    </section>
  );
}
interface TrialProps {
  disabled: boolean;
  count: number;
  disable: (on: boolean) => void;
  reset: () => void;
}
function Trial({ disabled, count, disable, reset }: TrialProps): ReactElement {
  return (
    <>
      <label className="settings-check">
        <Checkbox checked={disabled} onCheckedChange={disable} />
        Disabled example
      </label>
      <Button type="button" variant="outline" onClick={reset}>
        Reset example
      </Button>
      <output>
        {count} example {count === 1 ? 'action' : 'actions'}
      </output>
    </>
  );
}

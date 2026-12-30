import type { ReactElement, ReactNode } from 'react';
import { turnedTo } from '@house/project-model';
import { Button, Icon, Problem } from '@house/ui';
import { useAttempt, useSelected } from '../edit/SelectedElement';
import { MeasureField } from '../fields/MeasureField';
import { Pair, Section } from '../fields/Section';
/** Position and rotation, with a quarter turn on one button. */
export function Placement({ children }: { children?: ReactNode }): ReactElement {
  const { readOnly, edit } = useSelected();
  const { problem, attempt } = useAttempt();
  const quarterTurn = (): string =>
    edit((e) => turnedTo(e, (((e.rotation + 90) % 360) + 360) % 360));
  return (
    <Section title="Position">
      <Pair>
        <MeasureField id="x" />
        <MeasureField id="y" />
        <MeasureField id="rotation" />
        {children}
      </Pair>
      {!readOnly && (
        <div className="sel-actions">
          <Button
            variant="outline"
            onClick={(): void => {
              attempt(quarterTurn);
            }}
          >
            <Icon name="rotate" />
            Rotate 90°
          </Button>
        </div>
      )}
      <Problem text={problem} />
    </Section>
  );
}

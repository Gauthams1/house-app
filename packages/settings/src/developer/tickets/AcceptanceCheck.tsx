import { NativeSelect, Textarea } from '@house/ui';
import type { ReactElement } from 'react';
import type { ManualCheck } from './verification';
interface Props {
  criterion: { id: string; description: string };
  check: ManualCheck;
  change: (check: ManualCheck) => void;
}
export function AcceptanceCheck({ criterion, check, change }: Props): ReactElement {
  return (
    <fieldset className="developer-check">
      <legend>{criterion.id}</legend>
      <p>{criterion.description}</p>
      <label>
        Manual outcome
        <NativeSelect
          value={check.outcome}
          onChange={(e): void => {
            change({
              ...check,
              outcome: e.target.value as ManualCheck['outcome'],
              updatedAt: new Date().toISOString(),
            });
          }}
        >
          <option value="not-run">Not run</option>
          <option value="passed">Passed</option>
          <option value="failed">Failed</option>
        </NativeSelect>
      </label>
      <label>
        Expected / observed result and evidence
        <Textarea
          value={check.notes}
          maxLength={4000}
          placeholder="Environment, steps, observed result, screenshot or test reference"
          onChange={(e): void => {
            change({
              ...check,
              notes: e.target.value,
              updatedAt: new Date().toISOString(),
            });
          }}
        />
      </label>
    </fieldset>
  );
}

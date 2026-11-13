import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { useBuildingCommand } from '@house/editor-react';
import { CommitNumber, Disclosure } from '@house/ui';
import { FootprintFields } from './FootprintFields';
export function PlotFields(): ReactElement | null {
  const { building, readOnly } = useWorkspace();
  const command = useBuildingCommand();
  if (!building) return null;
  return (
    <Disclosure summary={<> Plot & buildable zone </>}>
      <fieldset disabled={readOnly} className="fields">
        {Object.entries(building.plot).map(([key, value]): ReactElement => (
          <CommitNumber
            key={key}
            label={key === 'north' ? 'North angle (°)' : `Plot ${key} (m)`}
            value={value}
            commit={(n): string =>
              command({ type: 'plot', plot: { ...building.plot, [key]: n } }, true)
            }
          />
        ))}
        <p>
          Illustrative rectangular survey. Setbacks are project inputs, not a code
          approval.
        </p>
        <FootprintFields />
      </fieldset>
    </Disclosure>
  );
}

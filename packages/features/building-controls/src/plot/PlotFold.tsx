import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { Disclosure } from '@house/ui';
import { FloorFields } from './FloorFields';
import { HouseFields } from './HouseFields';
import { PlotFields } from './PlotFields';
import { ReplaceHouse } from './ReplaceHouse';
import { SiteFields } from './SiteFields';
/** Everything about the house as a whole. Without a plot there is little to set. */
export function PlotFold(): ReactElement {
  const { building, readOnly } = useWorkspace();
  return (
    <Disclosure
      className="build-fold"
      summary={building ? 'Plot, house & floors' : 'House'}
    >
      <div className="build-group">
        {building && (
          <>
            <PlotFields building={building} />
            <HouseFields building={building} />
            <FloorFields building={building} />
            <SiteFields building={building} />
          </>
        )}
        <ReplaceHouse disabled={readOnly} />
      </div>
    </Disclosure>
  );
}

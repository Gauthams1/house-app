import type { ReactElement } from 'react';

import { Button } from '@house/ui';
import type { ModelTreeModel } from '../tree/useModelTree';
interface Props {
  model: ModelTreeModel;
}
/** Above the list: that nothing was found here. A number of finds is only read out. */
export function SearchStatus({ model }: Props): ReactElement {
  const { searching, found, floor, query } = model;
  const missed = searching && !found;
  return (
    <p role="status" className={missed ? 'model-message' : 'sr-only'}>
      {missed && `Nothing on ${floor} is called “${query.trim()}”.`}
      {searching && found > 0 && `${String(found)} found on ${floor}.`}
    </p>
  );
}
/** Below the list: where else to look, or that there is nothing yet. The plan says how to start. */
export function NextStep({ model }: Props): ReactElement | null {
  if (model.searching) return <OtherFloors model={model} />;
  if (!model.empty) return null;
  return <p className="model-message">{model.floor} has no elements yet.</p>;
}
function OtherFloors({ model }: Props): ReactElement | null {
  const { found, elsewhere, wide } = model;
  if (!elsewhere)
    return found ? null : (
      <p className="model-message model-hint">Try part of a name, or an ID such as D4.</p>
    );
  if (wide) return null;
  return (
    <div className="model-message">
      <Button
        type="button"
        onClick={(): void => {
          model.change({ type: 'widen' });
        }}
      >
        Show {elsewhere} on other floors
      </Button>
    </div>
  );
}

import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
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
/** Below the list: where else to look, or how to start on an empty floor. */
export function NextStep({
  model,
  addRoom,
}: Props & { addRoom: () => void }): ReactElement | null {
  const { readOnly } = useWorkspace();
  if (model.searching) return <OtherFloors model={model} />;
  if (!model.empty) return null;
  return (
    <div className="model-message">
      <p>{model.floor} has no elements yet.</p>
      {!readOnly && (
        <Button type="button" onClick={addRoom}>
          Add room
        </Button>
      )}
    </div>
  );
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

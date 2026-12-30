import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { useShowElement } from '@house/editor-react';
import { FindField } from './FindField';
import { NextStep, SearchStatus } from './TreeMessage';
import { ModelTree } from '../tree/ModelTree';
import { focusRow } from '../tree/row-focus';
import { useModelTree } from '../tree/useModelTree';
import type { TreeRow } from '../tree/rows';
/** Everything in the house, floor by floor: rooms with their contents, then the groups. */
export function ModelPanel({ addRoom }: { addRoom: () => void }): ReactElement {
  const list = useRef<HTMLDivElement>(null);
  const model = useModelTree();
  const show = useShowElement();
  const choose = ({ element, floor }: TreeRow): void => {
    if (element !== undefined) show(element, floor);
  };
  const { rows, wide } = model;
  // The button that adds the other floors goes away, so the focus moves to the first of them.
  useEffect(() => {
    if (wide) list.current?.querySelector<HTMLElement>('[data-key^="floor:"]')?.focus();
  }, [wide]);
  return (
    <div className="model-panel">
      <FindField
        floor={model.floor}
        query={model.query}
        change={(query): void => {
          model.change({ type: 'find', query });
        }}
        choose={(): void => {
          const found = rows.find((row): boolean => row.hit);
          if (found) choose(found);
        }}
        enter={(): void => {
          if (rows[0]) focusRow(list.current, rows[0].rowKey);
        }}
      />
      <SearchStatus model={model} />
      {rows.length > 0 && (
        <ModelTree
          label={`Elements on ${model.floor}`}
          list={list}
          rows={rows}
          selected={model.selected}
          choose={choose}
          turn={(key): void => {
            model.change({ type: 'turn', key });
          }}
        />
      )}
      <NextStep model={model} addRoom={addRoom} />
    </div>
  );
}

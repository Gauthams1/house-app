import { memo } from 'react';
import type { ReactElement } from 'react';
import { Icon } from '@house/ui';
import type { TreeRow } from './rows';
interface Props extends TreeRow {
  selected: boolean;
  /** The one row that Tab reaches; the arrow keys go through the others. */
  tabbable: boolean;
}
/** One line: a room or group with its arrow, or something inside it. */
export const ModelRow = memo(function ModelRow(row: Props): ReactElement {
  return (
    <div
      role="treeitem"
      className="model-row"
      data-key={row.rowKey}
      aria-level={row.depth}
      aria-posinset={row.position}
      aria-setsize={row.size}
      aria-expanded={row.open}
      aria-selected={row.element === undefined ? undefined : row.selected}
      tabIndex={row.tabbable ? 0 : -1}
      title={row.title}
    >
      {row.depth === 1 && (
        <span className="model-twist" data-twist={row.open !== undefined}>
          {row.open !== undefined && <Icon name="chevron-right" />}
        </span>
      )}
      <span className="model-face">
        {row.icon && <Icon name={row.icon} />}
        <span className="model-name">{row.name}</span>{' '}
        <span className="model-meta">{row.meta}</span>
      </span>
    </div>
  );
});

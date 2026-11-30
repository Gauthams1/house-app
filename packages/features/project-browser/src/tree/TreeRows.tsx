import { elementIcon } from './element-icon';
import { Button, Icon } from '@house/ui';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
interface Props {
  elements: Element[];
  selected: string;
  select: (id: string) => void;
}
export function TreeRows({ elements, selected, select }: Props): ReactElement {
  return (
    <div className="tree-list">
      {elements.map((element): ReactElement => (
        <Button
          type="button"
          key={element.id}
          aria-pressed={selected === element.id}
          onClick={(): void => {
            select(element.id);
          }}
        >
          <Icon name={elementIcon(element)} />
          <span className="entity-copy">
            <span className="entity-name">{element.name}</span>
            <span className="entity-id">
              {element.id} · {element.kind}
            </span>
          </span>
        </Button>
      ))}
    </div>
  );
}

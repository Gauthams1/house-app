import { ArchitecturalControls } from './ArchitecturalControls';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { Icon, Button, Disclosure } from '@house/ui';
import type { IconName } from '@house/ui';
import { BuildingControls } from '../building/BuildingControls';
import { BuildToolContent } from './BuildToolContent';
const tools: { id: IconName; title: string }[] = [
  { id: 'room', title: 'Rooms' },
  { id: 'wall', title: 'Walls' },
  { id: 'door', title: 'Doors' },
  { id: 'window', title: 'Windows' },
  { id: 'stairs', title: 'Stairs' },
  { id: 'ramp', title: 'Ramps' },
];
export function BuildPanel({
  selected,
  inspect,
  select,
}: {
  selected: Element | undefined;
  inspect: () => void;
  select: (id: string) => void;
}): ReactElement {
  const [tool, setTool] = useState('room');
  return (
    <section className="house-build-panel">
      <div className="house-build-tools" role="group" aria-label="Building tools">
        {tools.map((item) => (
          <Button
            type="button"
            key={item.id}
            aria-pressed={tool === item.id}
            onClick={(): void => {
              setTool(item.id);
            }}
          >
            <Icon name={item.id} />
            {item.title}
          </Button>
        ))}
      </div>
      <BuildToolContent
        tool={tool}
        selected={selected}
        inspect={inspect}
        select={select}
      />
      <ArchitecturalControls selected={selected} select={select} />
      <Disclosure summary={<> Plot, building & floors </>}>
        <BuildingControls />
      </Disclosure>
    </section>
  );
}

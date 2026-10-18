import { Input, Disclosure } from '@house/ui';
import { ArrivalLinks } from '../navigation/ArrivalLinks';
import { ModelLevels } from '../navigation/ModelLevels';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { TreeRows } from './TreeRows';
import { useVisibleWorkspace } from '@house/editor-react';
interface Props {
  selected: string;
  select: (id: string) => void;
}
export function ProjectTree({ selected, select }: Props): ReactElement {
  const [query, setQuery] = useState('');
  const state = useVisibleWorkspace();
  const matches = state.elements.filter((element): boolean =>
    `${element.id} ${element.name}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className="tree" aria-label="Project tree">
      <h2>Project browser</h2>
      <ModelLevels />
      <label className="search">
        Find an element
        <Input
          type="search"
          value={query}
          onChange={(event): void => {
            setQuery(event.target.value);
          }}
          placeholder="Name or ID"
        />
      </label>
      <Disclosure defaultOpen summary={<> Elements · {state.activeLevel} </>}>
        <TreeRows elements={matches} selected={selected} select={select} />
        {!matches.length && <p>No matching elements</p>}
      </Disclosure>
      <ArrivalLinks select={select} />
      <Disclosure summary={<> Drawings & issues </>}>
        <p>A-101 · Ground floor draft</p>
        <p>Issued drawings are not managed in this build.</p>
        <p>Export the current element schedule from Settings.</p>
      </Disclosure>
      <div className="tree-note">
        One model. Precise properties.
        <br />
        Select in the plan or browser.
      </div>
    </section>
  );
}

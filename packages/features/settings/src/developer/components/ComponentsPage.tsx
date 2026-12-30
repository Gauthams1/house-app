import { useState } from 'react';
import type { ReactElement } from 'react';
import { FilterSelect, SearchField } from '../../fields/Filters';
import { Page } from '../../layout/Page';
import { ResultList } from '../../layout/ResultList';
import { NoMatches } from '../../layout/Result';
import { Section } from '../../layout/Section';
import { ComponentResult } from './ComponentResult';
import type { Family } from './family';
import { actions } from './samples/actions';
import { feedback } from './samples/feedback';
import { inputs } from './samples/inputs';
import { layout } from './samples/layout';
import { navigation } from './samples/navigation';
import { overlays } from './samples/overlays';
const groups: Record<string, Family[]> = {
  Actions: actions,
  Inputs: inputs,
  Navigation: navigation,
  Feedback: feedback,
  Overlays: overlays,
  Layout: layout,
};
export const families = Object.entries(groups).flatMap(([group, list]) =>
  list.map((family) => ({ ...family, group, id: family.name })),
);
/** The controls that Home is built from, each in both appearances. */
export default function ComponentsPage(): ReactElement {
  const [text, setText] = useState('');
  const [group, setGroup] = useState('');
  const [picked, setPicked] = useState('');
  const words = text.trim().toLowerCase();
  const found = families.filter(
    (family) =>
      (!group || family.group === group) &&
      `${family.name} ${family.group} ${family.parts}`.toLowerCase().includes(words),
  );
  const shown = found.find((family) => family.id === picked) ?? found[0];
  return (
    <Page
      id="developer-components"
      result={shown ? <ComponentResult key={shown.id} family={shown} /> : <NoMatches />}
    >
      <Section>
        <SearchField label="Search components" value={text} change={setText} />
        <FilterSelect
          label="Category"
          all="All categories"
          options={Object.keys(groups)}
          value={group}
          change={setGroup}
        />
        <p className="settings-hint" role="status">
          {found.length} of {families.length} component families
        </p>
        <ResultList
          label="Component families"
          items={found}
          chosen={shown?.id}
          choose={setPicked}
        >
          {(family) => (
            <>
              <b>{family.name}</b>
              <small>{family.group}</small>
            </>
          )}
        </ResultList>
      </Section>
    </Page>
  );
}

import type { ReactElement } from 'react';
import { circulationMetrics } from '@house/project-model';
import type { Building } from '@house/project-model';
import { measureText, useShowElement } from '@house/editor-react';
import type { PickOption } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { PickField } from '../fields/ChoiceField';
import { MeasureField } from '../fields/MeasureField';
import { Facts, Pair, Section } from '../fields/Section';
import { elevationText } from '../panel/floor-facts';
import { floorsBeside } from './floors-beside';
import { Placement } from './Placement';
/** A stair or a ramp: the floors it joins, its size and its place. */
export function StairFields(): ReactElement {
  const { element, building } = useSelected();
  return (
    <>
      {building && element.circulation && <Connection building={building} />}
      <Section title="Size">
        <Pair>
          <MeasureField id="width" />
          <MeasureField id="depth" />
        </Pair>
      </Section>
      <Placement />
      {element.kind === 'stair' && (
        <p className="sel-note sel-foot">
          Not a structural or regulatory check. Check headroom, landings, structure,
          guarding and local rules before building.
        </p>
      )}
    </>
  );
}
function Connection({ building }: { building: Building }): ReactElement {
  const { element, preferences, edit } = useSelected();
  const show = useShowElement();
  const { from = '', to = '' } = element.circulation ?? {};
  const option = ({ id, name, elevation }: Building['levels'][number]): PickOption => ({
    value: id,
    label: `${name} · ${elevationText(elevation, preferences)}`,
  });
  const join = (next: { from: string; to: string }): string => {
    const problem = edit((e) =>
      e.circulation
        ? { ...e, levelId: next.from, circulation: { ...e.circulation, ...next } }
        : e,
    );
    if (!problem && next.from !== from) show(element.id, next.from);
    return problem;
  };
  return (
    <Section title="Floor connection">
      <PickField
        label="From floor"
        value={from}
        options={building.levels.map(option)}
        find="Find a floor"
        change={(id) => {
          const beside = floorsBeside(building, id).map((level) => level.id);
          return join({ from: id, to: beside.includes(to) ? to : (beside.at(-1) ?? '') });
        }}
      />
      <PickField
        label="To floor"
        value={to}
        options={floorsBeside(building, from).map(option)}
        find="Find a floor"
        change={(id) => join({ from, to: id })}
      />
      <Pair>
        <MeasureField id="landing" />
      </Pair>
      <Rise />
    </Section>
  );
}
function Rise(): ReactElement {
  const { element, building, preferences } = useSelected();
  const { rise, risers, riser, tread, slope } = circulationMetrics(element, { building });
  const stairs = element.kind === 'stair';
  const millimetres = (metres: number): string => (metres * 1000).toFixed(0);
  return (
    <Facts
      facts={[
        ['Rise', measureText(rise, preferences.units, preferences)],
        ['Risers', stairs && `${String(risers)} × ${millimetres(riser)} mm`],
        ['Treads', stairs && `${millimetres(tread)} mm`],
        ['Slope', !stairs && `${(slope * 100).toFixed(1)} %`],
      ]}
    />
  );
}

import type { ReactElement } from 'react';
import { usePreferences, useWorkspace } from '@house/editor-react';
import type { Preferences } from '@house/editor-state';
import type { FigureKey } from './element-figures';
import { FigureField } from './FigureField';
import { measureText } from './measure';
import type { PlacedFigure } from './place-figures';
import type { PlanFiguresState } from './usePlanFigures';
const unitNames: Record<Preferences['units'], string> = {
  m: 'metres',
  mm: 'millimetres',
  ft: 'feet',
};
/** Tab goes through the figures in this order, wherever they stand on the drawing. */
const order: FigureKey[] = [
  'offset',
  'width',
  'remaining',
  'depth',
  'left',
  'right',
  'back',
  'front',
];
interface Props {
  figures: PlanFiguresState;
  /** Gives the focus back to the drawing. */
  leave: () => void;
}
/** The measures of the selected element, on blue dimension lines over the plan. */
export function PlanFigures({ figures, leave }: Props): ReactElement | null {
  const preferences = usePreferences();
  const { readOnly } = useWorkspace();
  const { element, strings, problems, enter, restore, hold } = figures;
  if (!element || !strings.length) return null;
  const all = strings.flatMap((s) => s.figures);
  all.sort((a, b): number => order.indexOf(a.key) - order.indexOf(b.key));
  return (
    <div className="plan-figures" role="group" aria-label={`Measures of ${element.name}`}>
      <svg aria-hidden="true">
        {strings.map(({ path, figures: [first] }) => (
          <path key={first?.key} d={path} />
        ))}
      </svg>
      {all.map((figure) => {
        const text = measureText(figure.value, preferences);
        const shared = { figure, text, unit: unitNames[preferences.units] };
        const key = `${element.id} ${figure.key}`;
        return readOnly || figure.fixed ? (
          <PlainFigure key={key} {...shared} />
        ) : (
          <FigureField
            key={key}
            {...shared}
            {...{ enter, restore, hold, leave }}
            reason={problems.find((p) => p.key === figure.key)?.reason}
          />
        );
      })}
    </div>
  );
}
interface PlainProps {
  figure: PlacedFigure;
  text: string;
  unit: string;
}
/** A measure that cannot be changed here. */
function PlainFigure({ figure, text, unit }: PlainProps): ReactElement {
  const { key, name, left, top } = figure;
  return (
    <span className="plan-figure" data-figure={key} title={name} style={{ left, top }}>
      <span className="sr-only">{`${name} in ${unit}: `}</span>
      {text}
    </span>
  );
}

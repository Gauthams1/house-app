import type { KeyboardEvent, ReactElement } from 'react';
import { usePanelController } from '@house/panel-system';
import type { BuildingView } from '@house/scene';
import { namedViews } from './named-views';
import type { NamedView } from './named-views';
import { useViewKeys } from './useViewKeys';
import { ViewPicture } from './ViewPicture';
interface Props {
  value: BuildingView;
  /** Without a plot there is no site to look at. */
  plot: boolean;
  change: (view: BuildingView) => void;
  /** Frames the view again. */
  fit: () => void;
}
const steps: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};
/** The view an arrow key leads to: around the row, past what is not available. */
export function neighbourView(
  value: BuildingView,
  step: number,
  plot: boolean,
): BuildingView {
  const open = namedViews.filter(({ id }) => plot || id !== 'site');
  const at = open.findIndex(({ id }) => id === value);
  return open[(at + step + open.length) % open.length]?.id ?? value;
}
/**
 * Eight views of the house. One stop for the Tab key, the arrow keys move inside.
 * Full canvas hides the row; its keys go on working.
 */
export function ViewRow({ value, plot, change, fit }: Props): ReactElement | null {
  const { focused } = usePanelController();
  const show = (next: BuildingView): void => {
    if (next === value) fit();
    else change(next);
  };
  useViewKeys(show, fit);
  if (focused) return null;
  return (
    <div className="view-row" role="radiogroup" aria-label="3D view">
      {namedViews.map((view, index) => (
        <ViewButton
          key={view.id}
          {...view}
          number={index + 1}
          chosen={view.id === value}
          missing={view.id === 'site' && !plot}
          change={show}
          step={(by, row): void => {
            const next = neighbourView(value, by, plot);
            change(next);
            row?.querySelector<HTMLElement>(`[data-view=${next}]`)?.focus();
          }}
        />
      ))}
    </div>
  );
}
interface ViewButtonProps extends NamedView {
  number: number;
  chosen: boolean;
  missing: boolean;
  change: (view: BuildingView) => void;
  step: (by: number, row: HTMLElement | null) => void;
}
function ViewButton(props: ViewButtonProps): ReactElement {
  const { id, name, number, chosen, missing, change, step } = props;
  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    const by = steps[event.key];
    if (!by) return;
    event.preventDefault();
    step(by, event.currentTarget.parentElement);
  };
  return (
    <button
      type="button"
      role="radio"
      aria-checked={chosen}
      aria-label={name}
      data-view={id}
      tabIndex={chosen ? 0 : -1}
      disabled={missing}
      title={missing ? 'This project has no plot' : `${name} (${String(number)})`}
      onKeyDown={onKeyDown}
      onClick={(): void => {
        change(id);
      }}
    >
      <ViewPicture view={id} />
      <span>{name}</span>
      <small aria-hidden="true">{number}</small>
    </button>
  );
}

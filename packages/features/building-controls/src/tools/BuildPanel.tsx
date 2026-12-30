import { memo, useEffect, useRef } from 'react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import {
  pieceInHand,
  putAway,
  useBuildingCommand,
  useWorkspace,
} from '@house/editor-react';
import type { Element } from '@house/editor-state';
import { Button } from '@house/ui';
import { PlotFold } from '../plot/PlotFold';
import { Say, Section } from '../section/Section';
import { FloorVoid } from './FloorVoid';
import { PartGrid } from './PartGrid';
import { ToolOptions } from './ToolOptions';
import { ToolTiles } from './ToolTiles';
import { useBuildTools } from './useBuildTools';
import type { BuildTools } from './useBuildTools';
interface Props {
  selected: Element | undefined;
  /** Opens the values of the selected element. */
  inspect: () => void;
  /** More sections, after those about the house and its plot. */
  children?: ReactNode;
}
/** Everything a house is made of: take a piece in hand, then set it down on the drawing. */
export const BuildPanel = memo(function BuildPanel({
  selected,
  inspect,
  children,
}: Props): ReactElement {
  const { building, readOnly } = useWorkspace();
  const build = useBuildTools();
  const root = useRef<HTMLDivElement>(null);
  useToolFocus(root, build);
  useToolEscape(root);
  return (
    <div ref={root} className="build-panel" data-keeps-hand>
      {readOnly && <Say>View only. Reviewers can’t change the model.</Say>}
      <ToolTiles build={build} disabled={readOnly} />
      {!readOnly && (
        <div className="build-group build-options">
          <ToolOptions build={build} selected={selected} inspect={inspect} />
        </div>
      )}
      <Section title="Elements">
        {!building && <SetUp disabled={readOnly} />}
        <PartGrid held={build.part} disabled={readOnly || !building} />
      </Section>
      <FloorVoid selected={selected} disabled={readOnly} />
      <PlotFold />
      {children}
    </div>
  );
});
/** A plan without a plot has nowhere for building parts to stand. */
function SetUp({ disabled }: { disabled: boolean }): ReactElement {
  const command = useBuildingCommand();
  return (
    <>
      <Say>Building parts, stairs and ramps need a plot and floors.</Say>
      <div className="build-actions">
        <Button
          variant="secondary"
          disabled={disabled}
          onClick={(): void => {
            command({ type: 'initialize' });
          }}
        >
          Set up plot and floors
        </Button>
      </div>
    </>
  );
}
/** With a piece in hand, Escape is for the drawing. After that it closes the tool. */
function useToolEscape(root: RefObject<HTMLElement | null>): void {
  useEffect((): (() => void) | undefined => {
    const panel = root.current;
    if (!panel) return undefined;
    const close = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || event.defaultPrevented || pieceInHand()) return;
      if (putAway()) event.preventDefault();
    };
    panel.addEventListener('keydown', close);
    return (): void => {
      panel.removeEventListener('keydown', close);
    };
  }, [root]);
}
/**
 * A tool that closes gives the focus back to its picture, if its own button had it. After a
 * piece in hand, the drawing gives the focus back to where that was picked up.
 */
function useToolFocus(
  root: RefObject<HTMLElement | null>,
  { chosen, hand }: BuildTools,
): void {
  const before = useRef({ chosen, hand });
  useEffect((): void => {
    const { chosen: closed, hand: held } = before.current;
    before.current = { chosen, hand };
    if (chosen || !closed || held || document.activeElement !== document.body) return;
    root.current
      ?.querySelector<HTMLElement>(`[data-tool="${closed}"]`)
      ?.focus({ preventScroll: true });
  }, [root, chosen, hand]);
}

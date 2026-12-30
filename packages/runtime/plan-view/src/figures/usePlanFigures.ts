import { useMemo, useState } from 'react';
import { elementChanged } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import type { Box } from '@house/project-model';
import {
  useEditorDispatch,
  usePlanParts,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import { wallRuns } from '../geometry/wall-runs';
import type { PlanView } from '../plan-camera';
import { typed } from './apply-figure';
import type { House } from './apply-figure';
import { isSide } from './clearance';
import { elementFigures } from './element-figures';
import type { Figure, FigureKey, FigureString, Floor } from './element-figures';
import { CHIP } from './figure-line';
import { inTheWay } from './in-the-way';
import { placeFigures } from './place-figures';
import type { PlacedString } from './place-figures';
import { useWrongValues } from './wrong-values';
import type { Problem } from './wrong-values';
export interface PlanFiguresState {
  element: Element | undefined;
  strings: PlacedString[];
  /** Where the figures are, in pixels, for what has to stay clear of them. */
  boxes: Box[];
  /** Wrong values, which stay in their figures. */
  problems: Problem[];
  /** Why a value is not possible: the one in the figure in use, or else the latest one. */
  reason: string | undefined;
  /** Uses what was typed. False when it is not possible. */
  enter: (figure: Figure, text: string) => boolean;
  /** Forgets the wrong value of a figure. */
  restore: (key: FigureKey) => void;
  /** Names the figure that somebody types in. It keeps its place. */
  hold: (key: FigureKey | undefined) => void;
}
interface Options {
  element: Element | undefined;
  /** The open floor. */
  elements: Element[];
  view: PlanView;
  /** The element is being moved: only what changes with its place matters. */
  isMoving: boolean;
}
/** The measures of an element on the drawing, and what typing into them does. */
export function usePlanFigures(options: Options): PlanFiguresState {
  const { element, elements } = options;
  const [problems, report] = useWrongValues(element);
  const [held, hold] = useState<FigureKey>();
  const house = useHouse(elements);
  const dispatch = useEditorDispatch();
  const strings = usePlaced(options, house.floor, held);
  const boxes = useMemo(() => strings.flatMap(boxesOf), [strings]);
  const said = problems.find((p): boolean => p.key === held) ?? problems.at(-1);
  return {
    ...{ element, strings, boxes, problems, reason: said?.reason, hold },
    restore: report,
    enter: (figure, text): boolean => {
      if (!element) return false;
      const { next, reason } = typed(element, figure, text, house);
      report(figure.key, reason);
      if (next && next !== element) dispatch(elementChanged(next));
      return !reason;
    },
  };
}
function useHouse(elements: Element[]): House {
  const { building, elements: all } = useWorkspace();
  const preferences = usePreferences();
  const floor = useMemo(
    (): Floor => ({ elements, building, runs: wallRuns(elements) }),
    [elements, building],
  );
  return { all, floor, preferences };
}
function usePlaced(
  { element, view, isMoving }: Options,
  floor: Floor,
  held: FigureKey | undefined,
): PlacedString[] {
  const preferences = usePreferences();
  const { names, dimensions } = usePlanParts();
  const measured = useMemo(() => {
    const all = element ? elementFigures(element, floor) : [];
    const distances = all.filter(hasDistance);
    return isMoving && distances.length ? distances : all;
  }, [element, floor, isMoving]);
  return useMemo(() => {
    if (!element) return [];
    const drawn = { ...floor, view, preferences, names, dimensions };
    return placeFigures(measured, view, inTheWay(element, drawn), held);
  }, [element, measured, floor, view, preferences, names, dimensions, held]);
}
function hasDistance({ figures }: FigureString): boolean {
  return figures.some((f): boolean => isSide(f.key) || f.key === 'offset');
}
function boxesOf({ figures }: PlacedString): Box[] {
  return figures.map(({ left: x, top: y }): Box => ({
    ...{ x, y },
    right: x + CHIP.width,
    bottom: y + CHIP.height,
  }));
}

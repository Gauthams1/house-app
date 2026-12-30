import type { BuildingView, SpatialViewState } from '@house/scene';
import { viewName } from './named-views';
export interface HintState {
  mode: SpatialViewState['mode'];
  view: BuildingView;
  /** Width of the drawing in pixels. */
  width: number;
  /** What a drag is doing. */
  message: string;
  /** Number of model files on their way. */
  loading: number;
  /** Number of model files that could not be read. */
  missing: number;
  /** There is a picture to turn and to move things in. */
  drawn: boolean;
}
const hints = {
  orbit: {
    long: 'Drag to orbit, right-drag to pan, scroll to zoom.',
    short: 'Drag to orbit.',
  },
  move: {
    long: 'Drag an element to move it. Drag the table to pan.',
    short: 'Drag an element to move it.',
  },
};
/** The one sentence under the picture: what happens now, or what you can do. */
export function threeHint(state: HintState): string {
  const { mode, view, width, drawn } = state;
  const news = drawn ? newsOf(state) : '';
  if (news) return width < 800 ? firstSentence(news) : news;
  if (!drawn || width < 600) return viewName(view);
  return width < 800 ? hints[mode].short : hints[mode].long;
}
function newsOf({ message, loading, missing }: HintState): string {
  if (message) return message;
  if (loading > 0) return 'Loading furniture…';
  if (missing === 1) return 'A model file is missing. A box of its size stands in.';
  return missing > 1
    ? `${String(missing)} model files are missing. Boxes of their size stand in.`
    : '';
}
/** The strip shows a sentence only when all of it fits, so a narrow one gets less. */
function firstSentence(text: string): string {
  const [first = text, rest] = text.split('. ');
  return rest === undefined ? first : first + '.';
}

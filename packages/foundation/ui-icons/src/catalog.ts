import type { Drawing } from './drawings/drawing';
import { actions } from './drawings/actions';
import { contents } from './drawings/contents';
import { structure } from './drawings/structure';
import { views } from './drawings/views';
const drawings = { ...structure, ...contents, ...actions, ...views };
export type IconName = keyof typeof drawings;
export const iconNames = Object.keys(drawings) as IconName[];
export function drawingOf(name: IconName): Drawing {
  return drawings[name];
}

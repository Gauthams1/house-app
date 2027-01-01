import { crash } from './crash.mjs';
import { fieldErrors } from './field-errors.mjs';
import { gestures3d } from './gestures-3d.mjs';
import { keyboardFocus } from './keyboard-focus.mjs';
import { mcpAgent } from './mcp-agent.mjs';
import { menu } from './menu.mjs';
import { planGestures } from './plan-gestures.mjs';
import { plotBoundary } from './plot-boundary.mjs';
import { quit } from './quit.mjs';
import { viewMemory } from './view-memory.mjs';
import { windowPlace } from './window-place.mjs';
/** Order matters: restarting scenarios come last so earlier ones share one process. */
export const scenarios = [
  planGestures,
  gestures3d,
  fieldErrors,
  keyboardFocus,
  menu,
  viewMemory,
  plotBoundary,
  mcpAgent,
  windowPlace,
  quit,
  crash,
];

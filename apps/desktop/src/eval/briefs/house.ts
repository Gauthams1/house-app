import type { Brief } from './types';
import { buildHouse } from './house-script';
import { assertHouse } from './house-oracle';

export const houseBrief: Brief = {
  id: 'house-from-empty',
  brief:
    'The open project is empty. Design a house on a 25-cent plot (1 cent = 40.468564224 m2) ' +
    'with a 10-cent building footprint inside it: a parking basement (three cars fully ' +
    'inside the plot, a ramp from the ground floor), three floors above it (ground, first, ' +
    'second), one large room per level inside the footprint, a stair between every adjacent pair ' +
    'of levels, a ground-floor entrance door, and a top floor whose rooms have a glass ' +
    'exterior. Read house_server_info first and use its coordinate frame and units.',
  start: () => ({ version: 1, name: 'Eval project', elements: [] }),
  script: buildHouse,
  assert: assertHouse,
};

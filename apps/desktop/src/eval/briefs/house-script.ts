import { SQUARE_METRES_PER_CENT } from '@house/project-model';
import type { Agent } from '../agent';
import type { Evidence } from './types';

const PLOT_WIDTH = 31;
const FOOTPRINT = { x: 5, y: 7, width: 20 };
// A room may be at most 20 m in each direction, so the 20.23 m deep footprint holds 20.
const ROOM = { x: 5, y: 7, width: 20, depth: 20 };
const glass = { interior: 'glass', exterior: 'glass', thickness: 0.2 };
/** Rooms by level in batch order; the receipt's `created` ids follow the same order. */
const rooms = [
  { levelId: 'B1', name: 'Garage', finishes: undefined },
  { levelId: 'G', name: 'Living and dining', finishes: undefined },
  { levelId: 'L1', name: 'Bedrooms', finishes: undefined },
  { levelId: 'L2', name: 'Glass lounge', finishes: glass },
];
type Element = Record<string, unknown>;

async function edit(agent: Agent, id: string, patch: Element): Promise<void> {
  const element = await agent.read<Element>('house_get_element', { id });
  await agent.write('house_update_element', { element: { ...element, ...patch } });
}
async function shape(agent: Agent): Promise<void> {
  const cent = SQUARE_METRES_PER_CENT;
  await agent.write('house_create_building', { upper: 2, basements: 1 });
  const plot = { width: PLOT_WIDTH, depth: (25 * cent) / PLOT_WIDTH };
  await agent.write('house_set_plot', {
    plot: { ...plot, front: 2, rear: 2, left: 2, right: 2, north: 0 },
  });
  await agent.write('house_set_footprint', {
    footprint: {
      ...FOOTPRINT,
      depth: (10 * cent) / FOOTPRINT.width,
      rotation: 0,
    },
  });
}
async function furnish(agent: Agent): Promise<string[]> {
  const batch = rooms.map((r) => ({ type: 'room', levelId: r.levelId }));
  const made = await agent.write('house_command', {
    command: { type: 'batch', commands: batch },
  });
  for (const [index, id] of made.created.entries()) {
    const room = rooms[index];
    await edit(agent, id, {
      ...ROOM,
      name: room?.name,
      ...(room?.finishes ? { finishes: room.finishes } : {}),
    });
  }
  return made.created;
}
async function park(agent: Agent, garage: string): Promise<void> {
  for (const x of [8, 12, 16]) {
    const car = await agent.write('house_place_asset', {
      assetId: 'VEH-CAR',
      levelId: 'B1',
      roomId: garage,
    });
    const id = car.created[0] ?? '';
    await edit(agent, id, { x, y: 12 });
  }
}
async function connect(agent: Agent): Promise<void> {
  for (const [from, to] of [
    ['B1', 'G'],
    ['G', 'L1'],
    ['L1', 'L2'],
  ])
    await agent.write('house_add_stair', { from, to });
  const ramp = await agent.write('house_add_ramp', { from: 'G', to: 'B1' });
  await edit(agent, ramp.created[0] ?? '', { x: 21.5, y: 7.2, width: 3, depth: 20 });
}
/** Empty project to a four-level house with parking, stairs and a glazed top floor. */
export async function buildHouse(agent: Agent): Promise<Evidence> {
  await shape(agent);
  const ids = await furnish(agent);
  await park(agent, ids[0] ?? '');
  await connect(agent);
  await agent.write('house_add_door', { roomId: ids[1] ?? '' });
  return {};
}

import { expect, it } from 'vitest';
import { namedWriteRequest, writeTools } from './mcp-write-tools';
it('publishes distinct building, room, opening and circulation commands', (): void => {
  const names = writeTools.map((tool): string => (tool as { name: string }).name);
  expect(names).toContain('house_add_stair');
  expect(names).toContain('house_add_ramp');
  expect(names).toContain('house_move_building');
  expect(new Set(names).size).toBe(names.length);
});
it('maps stair and ramp aliases to validated circulation commands', (): void => {
  expect(
    namedWriteRequest('house_add_stair', { revision: 7, from: 'B1', to: 'G' }),
  ).toEqual({
    revision: 7,
    command: { type: 'circulation', kind: 'stair', from: 'B1', to: 'G' },
  });
  expect(
    namedWriteRequest('house_add_ramp', { revision: 7, from: 'B1', to: 'G' }),
  ).toEqual({
    revision: 7,
    command: { type: 'circulation', kind: 'ramp', from: 'B1', to: 'G' },
  });
});

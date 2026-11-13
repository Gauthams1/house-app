/**
 * One rejecting call per WRITE tool in the policy catalog (`mode: 'write'`), run against
 * the real server over HTTP by contract.test.ts. Each entry names the typed `errorCode`
 * the agent must get back and, optionally, a machine field the error must carry.
 * Add a row here when you add a write tool: the meta-test fails until you do.
 */
export interface Reject {
  /** Arguments for the call; `revision` is the current document revision. */
  args: (revision: number) => object;
  /** Expected `structuredContent.errorCode`. */
  code: string;
  /** A `structuredContent` key a recovering agent needs (for example `currentRevision`). */
  field?: string;
  /** What is wrong with the call, for the evidence doc. */
  why: string;
}
// The app snapshot in the harness is at revision 10; any other revision is stale.
const STALE_APP = 3;
const make = (code: string, why: string, fn: Reject['args'], field?: string): Reject => ({
  args: fn,
  code,
  why,
  ...(field ? { field } : {}),
});
const bad = (code: string, why: string, rest: object, field?: string): Reject =>
  make(code, why, (revision) => ({ revision, ...rest }), field);
const stale = (rest: object): Reject =>
  make(
    'STALE_REVISION',
    'document revision one behind',
    (revision) => ({ revision: revision - 1, ...rest }),
    'currentRevision',
  );
const staleApp = (rest: object): Reject =>
  make(
    'STALE_REVISION',
    'app revision behind the synced app state',
    () => ({ revision: STALE_APP, ...rest }),
    'currentRevision',
  );
const plot = { width: 10, depth: 20, front: 2, rear: 2, left: 2, right: 2, north: 0 };
const level = { id: 'G', name: 'Ground', kind: 'ground', elevation: 0, height: 99 };
const element = {
  id: 'X1',
  name: 'x',
  kind: 'room',
  x: 0,
  y: 0,
  width: 1,
  depth: 1,
  rotation: 0,
  material: 'timber',
};
const unknownLevel = 'level L9 does not exist';
const unknownRoom = 'room R9 does not exist';

export const rejects: Record<string, Reject> = {
  house_set_plot: bad('COMMAND_REJECTED', 'footprint no longer inside setbacks', {
    plot,
  }),
  house_set_footprint: bad('COMMAND_REJECTED', 'footprint at x 30 leaves the plot', {
    footprint: { x: 30, y: 2, width: 16, depth: 12, rotation: 0 },
  }),
  house_move_building: bad('COMMAND_REJECTED', 'x 150 puts the footprint outside', {
    x: 150,
    y: 2,
  }),
  house_rotate_building: stale({}),
  house_add_level: bad(
    'INVALID_ARGUMENTS',
    'kind is not upper or basement',
    { kind: 'attic' },
    'valid',
  ),
  house_update_level: bad('INVALID_ARGUMENTS', 'storey height 99 m over the 10 m cap', {
    level,
  }),
  house_duplicate_level: bad('NOT_FOUND', unknownLevel, { id: 'L9' }, 'valid'),
  house_delete_level: bad('COMMAND_REJECTED', 'ground floor G cannot be deleted', {
    id: 'G',
  }),
  house_create_room: bad('COMMAND_REJECTED', unknownLevel, { levelId: 'L9' }),
  house_place_asset: bad('NOT_FOUND', 'asset NOPE is not in the catalog', {
    assetId: 'NOPE',
    levelId: 'G',
  }),
  house_add_door: bad('NOT_FOUND', unknownRoom, { roomId: 'R9' }, 'valid'),
  house_add_window: bad('NOT_FOUND', unknownRoom, { roomId: 'R9', wall: 'north' }),
  house_update_element: bad('NOT_FOUND', 'element X1 does not exist', { element }),
  house_delete_element: stale({ id: 'X1' }),
  house_add_circulation: bad('COMMAND_REJECTED', unknownLevel, {
    kind: 'stair',
    from: 'G',
    to: 'L9',
  }),
  house_add_stair: bad('COMMAND_REJECTED', unknownLevel, { from: 'G', to: 'L9' }),
  house_add_ramp: bad('COMMAND_REJECTED', 'a ramp needs two different levels', {
    from: 'G',
    to: 'G',
  }),
  house_create_building: bad('INVALID_ARGUMENTS', '99 upper floors, cap is 20', {
    upper: 99,
    basements: 0,
  }),
  house_command: bad(
    'INVALID_ARGUMENTS',
    'command.type is a typo',
    { command: { type: 'rooom' } },
    'valid',
  ),
  house_apply_changes: make(
    'TOOL_FAILED',
    'change set unknown (proposal tools are not typed NOT_FOUND)',
    (revision) => ({
      changeSetId: '00000000-0000-4000-8000-000000000000',
      revision,
      idempotencyKey: 'k',
    }),
  ),
  house_update_preferences: staleApp({ patch: {} }),
  house_navigate: staleApp({ page: 'home' }),
  house_open_project: staleApp({ projectId: 'p1' }),
  house_create_project: staleApp({ name: 'n', template: 'blank' }),
  house_rename_project: staleApp({ projectId: 'p1', name: 'n' }),
  house_trash_project: staleApp({ projectId: 'p1' }),
  house_restore_project: staleApp({ projectId: 'p1' }),
  house_save_project: staleApp({}),
  house_import_project: staleApp({ file: { version: 1, name: 'x', elements: [] } }),
  house_set_view: staleApp({ view: 'plan' }),
  house_select_element: staleApp({}),
  house_history: staleApp({ direction: 'undo' }),
};

import app from '../../../package.json' with { type: 'json' };
import { sleep } from '../input.mjs';
import {
  callTool,
  freePort,
  grantProject,
  revokeGrant,
  serverInfo,
  startMcp,
  stopMcp,
  waitFor,
} from '../mcp.mjs';
import { scenario } from '../scenario.mjs';
import {
  activeProject,
  clickText,
  clickUndo,
  createProject,
  goTo,
  openPanel,
  pageText,
  textPoint,
  undoSnapshots,
} from '../ui.mjs';

const ROOM = { levelId: 'G' };
const listed = '#house-panel-model [role=treeitem]';
const elementsOf = async (client) => (await activeProject(client)).elements;

async function createAgentProject({ client, rec }) {
  await createProject(client, 'MCP agent QA');
  await goTo(client, 'Design');
  rec.check('opens a fresh project', (await activeProject(client)).name, 'MCP agent QA');
}
async function startAndGrant({ client, rec, memo }) {
  memo.mcp = await startMcp(client, await freePort());
  const status = await grantProject(client);
  rec.check(
    'the server runs and the project write grant is on',
    [status.running, status.writeEnabled, status.grantScope],
    [true, true, 'project'],
  );
  const read = await callTool(memo.mcp, 'house_get_building');
  rec.truthy(
    'an agent with the token reads the open project',
    !read.isError && read.structured.projectId,
  );
  memo.before = {
    revision: read.structured.revision,
    undo: await undoSnapshots(client),
    elements: await elementsOf(client),
  };
}
async function roomIsVisible({ client, rec, memo }) {
  const created = memo.created;
  const shown = await waitFor(
    () => elementsOf(client),
    (els) => created in els,
  );
  rec.truthy('the model shows the new room', created in shown);
  await openPanel(client, 'model');
  await sleep(600);
  rec.truthy('Model lists the new room', await textPoint(client, listed, 'New room'));
}
async function agentWritesARoom({ client, rec, memo }) {
  const { before, mcp } = memo;
  const write = await callTool(mcp, 'house_create_room', {
    ...ROOM,
    revision: before.revision,
  });
  const [created] = write.data.created;
  rec.check(
    'the write is accepted with one created id',
    [write.isError, write.data.created.length],
    [false, 1],
  );
  memo.created = created;
  await roomIsVisible({ client, rec, memo });
  rec.check(
    'exactly one undo snapshot was added',
    await undoSnapshots(client),
    before.undo + 1,
  );
  rec.check(
    'the receipt revision advanced by one',
    write.data.revision,
    before.revision + 1,
  );
}
async function oneUndoReverts({ client, rec, memo }) {
  await clickUndo(client);
  const after = await waitFor(
    () => elementsOf(client),
    (els) => Object.keys(els).length === Object.keys(memo.before.elements).length,
  );
  rec.check('one Undo restores the model exactly', after, memo.before.elements);
  rec.check(
    'undo snapshots return to the starting count',
    await undoSnapshots(client),
    memo.before.undo,
  );
}
async function staleRevisionIsNamed({ client, rec, memo }) {
  const live = (await callTool(memo.mcp, 'house_get_building')).structured.revision;
  const stale = await callTool(memo.mcp, 'house_create_room', {
    ...ROOM,
    revision: memo.before.revision,
  });
  rec.check(
    'a stale revision is refused',
    [stale.isError, stale.errorCode],
    [true, 'STALE_REVISION'],
  );
  rec.check(
    'the refusal names the current revision',
    stale.structured.currentRevision,
    live,
  );
  rec.check(
    'a refused write records nothing',
    await undoSnapshots(client),
    memo.before.undo,
  );
  memo.live = live;
}
async function revokedGrantBlocksWrites({ client, rec, memo }) {
  const status = await revokeGrant(client);
  rec.check('revoking turns the write grant off', status.writeEnabled, false);
  const denied = await callTool(memo.mcp, 'house_create_room', {
    ...ROOM,
    revision: memo.live,
  });
  rec.check(
    'the next write fails with the disabled-writes code',
    [denied.isError, denied.errorCode],
    [true, 'WRITE_DISABLED'],
  );
  rec.check(
    'the denied write records nothing',
    await undoSnapshots(client),
    memo.before.undo,
  );
  rec.check('stopping the server leaves it off', (await stopMcp(client)).running, false);
}
/** The build writes the version into both halves of the app; here both are asked for it. */
async function versionIsTold({ client, rec, memo }) {
  const { version } = await serverInfo(memo.mcp);
  rec.check('an agent is told the version of the app', version, app.version);
  await goTo(client, 'Settings');
  await clickText(client, '.settings-nav button', 'About & updates');
  await sleep(300);
  const shown = await pageText(client, 'Version \\S+');
  rec.check('About shows the same version', shown, `Version ${app.version}`);
  await goTo(client, 'Design');
}
export const mcpAgent = scenario('mcp-agent', [
  createAgentProject,
  startAndGrant,
  versionIsTold,
  agentWritesARoom,
  oneUndoReverts,
  staleRevisionIsNamed,
  revokedGrantBlocksWrites,
]);

import { META, press } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import { clickText, goTo, openProject, undoSnapshots, viewState } from '../ui.mjs';
const floorOne = { context: 'Option A / Floor 1', threeD: true };
const groundPlan = { context: 'Option A / Ground floor', threeD: false };
async function setFloorAndView({ client, rec }) {
  await openProject(client, 'test mcp');
  if ((await viewState(client)).threeD) await clickText(client, 'button', '2D Plan');
  await press(client, ']', META);
  await clickText(client, 'button', 'Whole house 3D', true);
  rec.check('Floor 1 in 3D before quitting', await viewState(client), floorOne);
}
async function restartRestoresIt(context) {
  const { rec } = context;
  await context.restart();
  await goTo(context.client, 'Design');
  rec.check(
    'a real restart restores Floor 1 in 3D',
    await viewState(context.client),
    floorOne,
  );
  rec.check('restoring a view adds no history', await undoSnapshots(context.client), 0);
}
async function otherProjectDoesNotLeak({ client, rec }) {
  await openProject(client, 'Courtyard House');
  rec.check(
    'another project opens on its own floor and view',
    await viewState(client),
    groundPlan,
  );
  await openProject(client, 'test mcp');
  rec.check(
    'returning restores the remembered floor and view',
    await viewState(client),
    floorOne,
  );
}
async function resetForNextScenario({ client }) {
  await clickText(client, 'button', '2D Plan');
  await press(client, '[', META);
}
export const viewMemory = scenario('view-memory', [
  setFloorAndView,
  restartRestoresIt,
  otherProjectDoesNotLeak,
  resetForNextScenario,
]);

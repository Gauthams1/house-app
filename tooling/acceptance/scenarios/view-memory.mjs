import { META, press } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import { SAMPLE, goTo, openProject, showView, undoSnapshots, viewState } from '../ui.mjs';
const floorOne = { floor: 'Floor 1', threeD: true };
const groundPlan = { floor: 'Ground floor', threeD: false };
async function setFloorAndView({ client, rec }) {
  await openProject(client, SAMPLE);
  await showView(client, 'Plan');
  await press(client, ']', META);
  await showView(client, '3D');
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
  await openProject(client, SAMPLE);
  rec.check(
    'returning restores the remembered floor and view',
    await viewState(client),
    floorOne,
  );
}
async function resetForNextScenario({ client }) {
  await showView(client, 'Plan');
  await press(client, '[', META);
}
export const viewMemory = scenario('view-memory', [
  setFloorAndView,
  restartRestoresIt,
  otherProjectDoesNotLeak,
  resetForNextScenario,
]);

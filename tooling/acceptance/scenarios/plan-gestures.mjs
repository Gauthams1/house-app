import { META, drag, press } from '../input.mjs';
import { changedIds, scenario } from '../scenario.mjs';
import {
  activeProject,
  clickText,
  clickUndo,
  openProject,
  pageText,
  point,
  undoSnapshots,
  viewState,
} from '../ui.mjs';
const car = 'g.plan-element[aria-label="Select F1 Car 1"]';
const room = 'g.plan-element[aria-label="Select R5 Living and dining"]';
async function openInPlan({ client, rec, memo }) {
  await openProject(client, 'test mcp');
  if ((await viewState(client)).threeD) await clickText(client, 'button', '2D Plan');
  rec.check('opens on the ground floor in the plan', await viewState(client), {
    context: 'Option A / Ground floor',
    threeD: false,
  });
  memo.start = await activeProject(client);
  rec.check('starts with no undo entries', await undoSnapshots(client), 0);
}
async function plainDragNavigates({ client, rec, memo }) {
  const from = await point(client, car);
  await drag(client, { from, to: { x: from.x + 90, y: from.y + 50 } });
  rec.check(
    'a plain drag leaves the model alone',
    (await activeProject(client)).elements,
    memo.start.elements,
  );
  rec.check('a plain drag records nothing', await undoSnapshots(client), 0);
}
async function modifierDragMoves({ client, rec, memo }) {
  const from = await point(client, car);
  const to = { x: from.x + 90, y: from.y + 50 };
  const readout = () =>
    pageText(client, 'Car 1 · X [\\d.-]+ / Y [\\d.-]+ m · Escape cancels');
  await drag(client, {
    from,
    to,
    modifiers: META,
    beforeRelease: async () => {
      memo.readout = await readout();
    },
  });
  rec.truthy(
    'shows the live move readout with Escape hint',
    memo.readout.includes('Escape cancels'),
  );
  const moved = (await activeProject(client)).elements.F1;
  rec.truthy('the car moved', moved.x !== memo.start.elements.F1.x);
  rec.check('the gesture is one undo entry', await undoSnapshots(client), 1);
}
async function undoRestores({ client, rec, memo }) {
  await clickUndo(client);
  rec.check(
    'undo restores the car exactly',
    (await activeProject(client)).elements.F1,
    memo.start.elements.F1,
  );
  rec.check('undo empties the history', await undoSnapshots(client), 0);
}
async function escapeCancels({ client, rec, memo }) {
  const from = await point(client, car);
  const cancel = () => press(client, 'Escape');
  await drag(client, {
    from,
    to: { x: from.x + 90, y: from.y + 50 },
    modifiers: META,
    beforeRelease: cancel,
  });
  rec.check(
    'Escape keeps the car in place',
    (await activeProject(client)).elements.F1,
    memo.start.elements.F1,
  );
  rec.check('Escape records nothing', await undoSnapshots(client), 0);
  rec.truthy(
    'reports the cancelled move',
    (await pageText(client, 'Move canceled.')).length > 0,
  );
}
async function roomCarriesOpenings({ client, rec, memo }) {
  const from = await point(client, room);
  await drag(client, { from, to: { x: from.x + 48, y: from.y + 24 }, modifiers: META });
  const after = (await activeProject(client)).elements;
  rec.check(
    'the room and its hosted doorways move together',
    changedIds(memo.start.elements, after),
    ['D17', 'D5', 'R5'],
  );
  rec.check('the room gesture is one undo entry', await undoSnapshots(client), 1);
  await clickUndo(client);
  rec.check(
    'one undo restores every element',
    (await activeProject(client)).elements,
    memo.start.elements,
  );
}
export const planGestures = scenario('plan-gestures', [
  openInPlan,
  plainDragNavigates,
  modifierDragMoves,
  undoRestores,
  escapeCancels,
  roomCarriesOpenings,
]);

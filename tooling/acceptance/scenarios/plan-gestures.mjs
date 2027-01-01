import { META, drag, press } from '../input.mjs';
import { changedIds, scenario } from '../scenario.mjs';
import {
  SAMPLE,
  activeProject,
  clickSelector,
  countOf,
  clickUndo,
  openProject,
  pageText,
  point,
  showView,
  undoSnapshots,
  viewState,
} from '../ui.mjs';
const car = '.plan-surface g.plan-element[data-id="F1"]';
const room = '.plan-surface g.plan-element[data-id="R5"]';
const carried = 'Release to set it down. Escape puts it back.';
async function openInPlan({ client, rec, memo }) {
  await openProject(client, SAMPLE);
  await showView(client, 'Plan');
  rec.check('opens on the ground floor in the plan', await viewState(client), {
    floor: 'Ground floor',
    threeD: false,
  });
  // The cars stand in front of the house: show the whole plot.
  await clickSelector(client, 'button[title="Fit plot"]');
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
  await drag(client, {
    from,
    to,
    modifiers: META,
    beforeRelease: async () => {
      memo.hint = await pageText(client, carried);
      memo.figures = await countOf(client, '.plan-figure');
    },
  });
  rec.check('says how to end the move while the car is carried', memo.hint, carried);
  rec.truthy('shows its distances on the way', memo.figures > 0);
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
  rec.check('the move is over', await pageText(client, carried), '');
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

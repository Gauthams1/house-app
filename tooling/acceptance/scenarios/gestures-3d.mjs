import { META, drag, press, sleep } from '../input.mjs';
import { canvasBox, settledColor } from '../scene.mjs';
import { scenario } from '../scenario.mjs';
import {
  SAMPLE,
  activeProject,
  clickText,
  clickUndo,
  openProject,
  pageText,
  showView,
  undoSnapshots,
  waitForText,
} from '../ui.mjs';
// Car 1 is the only blue body in the fixture; its roof is a dark teal, so brightness excludes it.
const BLUE_CAR = 'b > 150 && b > r + 60 && b > g + 20';
// A selected object is drawn in a highlight colour, so the car is located once, before any
// selection; afterwards the settled ground tells us the camera has stopped moving.
const GROUND = 'g > r + 10 && g > b + 30 && g > 70';
async function fitAndSettle(client) {
  await waitForText(client, 'button', 'Fit view');
  await clickText(client, 'button', 'Fit view');
  await settledColor(client, await canvasBox(client), GROUND);
}
async function switchTo3D({ client, rec, memo }) {
  await openProject(client, SAMPLE);
  await showView(client, '3D');
  await fitAndSettle(client);
  await sleep(1000);
  memo.car = await settledColor(client, await canvasBox(client), BLUE_CAR);
  memo.start = await activeProject(client);
  rec.check('starts with no undo entries', await undoSnapshots(client), 0);
}
async function orbitDoesNotEdit({ client, rec, memo }) {
  const box = await canvasBox(client);
  const from = { x: box.left + 40, y: box.top + 40 };
  await drag(client, { from, to: { x: from.x - 60, y: from.y + 20 } });
  rec.check(
    'orbiting leaves the model alone',
    (await activeProject(client)).elements,
    memo.start.elements,
  );
  rec.check('orbiting records nothing', await undoSnapshots(client), 0);
}
async function modifierDragMoves({ client, rec, memo }) {
  await fitAndSettle(client);
  const from = memo.car;
  const to = { x: from.x - 12, y: from.y + 6 };
  const readout = () => pageText(client, 'X [\\d.-]+ m, Y [\\d.-]+ m\\.');
  await drag(client, {
    from,
    to,
    modifiers: META,
    beforeRelease: async () => {
      memo.readout = await readout();
    },
  });
  rec.truthy('shows the live move readout', /^X .+ m, Y .+ m/.test(memo.readout));
  rec.truthy(
    'the car moved',
    (await activeProject(client)).elements.F1.x !== memo.start.elements.F1.x,
  );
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
  await fitAndSettle(client);
  const from = memo.car;
  const to = { x: from.x - 12, y: from.y + 6 };
  await drag(client, {
    from,
    to,
    modifiers: META,
    beforeRelease: () => press(client, 'Escape'),
  });
  rec.check(
    'Escape keeps the car in place',
    (await activeProject(client)).elements.F1,
    memo.start.elements.F1,
  );
  rec.check('Escape records nothing', await undoSnapshots(client), 0);
}
/** Where the settings stand, and what has the focus. */
const settings = `(() => {
  const panel = document.querySelector('#render-settings')?.getBoundingClientRect();
  const picture = document.querySelector('.three-host > canvas').getBoundingClientRect();
  return panel ? (panel.left >= picture.right ? 'beside the picture' : 'over it') : 'closed';
})()`;
/** Twice: the second time the focus came from the keyboard, and the tip of Close is open. */
async function settingsStandBeside({ client, rec }) {
  for (const time of ['', ' again']) {
    await clickText(client, '.drawing-strip button', 'Render settings');
    await sleep(500);
    rec.check(
      `Render settings opens${time}`,
      await client.evaluate(settings),
      'beside the picture',
    );
    await press(client, 'Escape');
    rec.check(`one Escape closes it${time}`, await client.evaluate(settings), 'closed');
  }
}
export const gestures3d = scenario('gestures-3d', [
  switchTo3D,
  orbitDoesNotEdit,
  modifierDragMoves,
  undoRestores,
  escapeCancels,
  settingsStandBeside,
]);

import { insertText, click, press, sleep } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import {
  activeProject,
  clickText,
  clickUndo,
  fieldState,
  goTo,
  openPlotFields,
  point,
  typeInField,
  undoSnapshots,
} from '../ui.mjs';
const BUILD = '#house-panel-build';
async function createProject({ client, rec, memo }) {
  await goTo(client, 'Projects');
  await clickText(client, 'button', 'New project', true);
  await click(client, await point(client, '[role=dialog] input'));
  await client.evaluate('document.activeElement.select()');
  await insertText(client, 'HB04 plot QA');
  await clickText(client, '[role=dialog] button', 'Create and open', true);
  await sleep(1500);
  memo.created = await activeProject(client);
  rec.check('creates and opens the new project', memo.created.name, 'HB04 plot QA');
}
async function editPlotTo24By30({ client, rec }) {
  await goTo(client, 'Design');
  await openPlotFields(client);
  await typeInField(client, BUILD, 'Plot width', '24');
  await typeInField(client, BUILD, 'Plot depth', '30');
  const { plot } = await activeProject(client);
  rec.check('a 24 by 30 m plot is 720 m²', plot.width * plot.depth, 720);
  rec.check('each plot edit is one undo entry', await undoSnapshots(client), 2);
}
async function zeroAndNegativeAreRefused({ client, rec }) {
  const before = (await activeProject(client)).plot;
  await typeInField(client, BUILD, 'Plot width', '0');
  await typeInField(client, BUILD, 'Plot depth', '-5');
  const width = await fieldState(client, BUILD, 'Plot width');
  rec.truthy(
    'zero width is refused with a reason',
    width.invalid && width.message.includes('was not changed'),
  );
  rec.check('the plot is unchanged', (await activeProject(client)).plot, before);
  rec.check('refused edits record nothing', await undoSnapshots(client), 2);
}
async function undoRestoresDepth({ client, rec, memo }) {
  await press(client, 'Escape');
  await clickUndo(client);
  const edited = (await activeProject(client)).plot;
  rec.check(
    'one undo returns the depth',
    [edited.width, edited.depth],
    [24, memo.created.plot.depth],
  );
}
async function reopenKeepsPlot(context) {
  const { rec, memo } = context;
  await context.restart();
  await goTo(context.client, 'Design');
  await openPlotFields(context.client);
  const reopened = (await activeProject(context.client)).plot;
  rec.check(
    'reopening keeps the plot',
    [reopened.width, reopened.depth],
    [24, memo.created.plot.depth],
  );
  const width = await fieldState(context.client, BUILD, 'Plot width');
  rec.check('the field shows the saved width', width.value, '24');
}
export const plotBoundary = scenario('plot-boundary', [
  createProject,
  editPlotTo24By30,
  zeroAndNegativeAreRefused,
  undoRestoresDepth,
  reopenKeepsPlot,
]);

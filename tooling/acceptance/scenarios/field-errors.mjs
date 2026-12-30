import { insertText, press } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import {
  activeProject,
  clickText,
  fieldState,
  focusField,
  focusedLabel,
  openPanel,
  openPlotFields,
  openProject,
  showView,
  typeInField,
  undoSnapshots,
} from '../ui.mjs';
const BUILD = '#house-panel-build';
const SELECTION = '#house-panel-properties';
const refused = (label, reason) => `${label} was not changed. ${reason}`;
async function refuse(context, panel, [label, text, message, value]) {
  const { client, rec } = context;
  await typeInField(client, panel, label, text);
  const state = await fieldState(client, panel, label);
  rec.check(`${label} ${JSON.stringify(text)} is refused with its reason`, state, {
    value,
    invalid: true,
    message,
  });
}
async function openHouse({ client, rec, memo }) {
  await openProject(client, 'test mcp');
  await showView(client, 'Plan');
  memo.start = await activeProject(client);
  rec.check('starts with no undo entries', await undoSnapshots(client), 0);
}
/** In the plot fields a refused value stays in its field, next to what would have worked. */
const kept = (value, unit = ' m') => `Kept at ${value.toFixed(2)}${unit}.`;
async function plotFieldsRefuseBadEdits(context) {
  const { client, rec, memo } = context;
  await openPlotFields(client);
  const plot = memo.start.plot;
  const around = 'Around the house and its setbacks, the plot can be 27.00 to 200.00 m.';
  const cases = [
    ['Plot width', '5', `${around} ${kept(plot.width)}`, '5'],
    ['Plot depth', '', `Enter a number. ${kept(plot.depth)}`, ''],
    ['North angle', '400', `Enter 0 to 360°. ${kept(plot.north, '°')}`, '400'],
  ];
  for (const entry of cases) await refuse(context, BUILD, entry);
  rec.check('the saved plot is unchanged', (await activeProject(client)).plot, plot);
  rec.check('refused plot edits record nothing', await undoSnapshots(client), 0);
}
async function focusMovesOnAfterRefusal({ client, rec }) {
  await typeInField(client, BUILD, 'Plot width', '5');
  rec.truthy(
    'Tab leaves a refused field and focus moves on',
    (await focusedLabel(client)).startsWith('Plot depth'),
  );
}
async function escapeRestoresText({ client, rec, memo }) {
  await focusField(client, BUILD, 'South');
  await insertText(client, '9');
  await press(client, 'Escape');
  rec.check(
    'Escape restores the committed text without a message',
    await fieldState(client, BUILD, 'South'),
    {
      value: memo.start.plot.rear.toFixed(2),
      invalid: false,
      message: null,
    },
  );
  rec.check('Escape records nothing', await undoSnapshots(client), 0);
}
async function objectFieldsRefuseBadEdits(context) {
  const { client, rec, memo } = context;
  await openPanel(client, 'model');
  await clickText(client, '#house-panel-model [role=treeitem]', 'Living and dining');
  // In this panel a refused value stays in its field, next to the range that is allowed.
  const width = 'With its doors and windows it can be 1.00 to 20.00 m. Kept at 10.00 m.';
  const place = 'Inside the house it can be 5.00 to 15.00 m. Kept at 5.00 m.';
  const cases = [
    ['Width', '0', width, '0'],
    ['Width', '', 'Enter a number. Kept at 10.00 m.', ''],
    ['X position', '500', place, '500'],
    ['X position', '60', place, '60'],
  ];
  for (const entry of cases) await refuse(context, SELECTION, entry);
  rec.check(
    'the room is unchanged',
    (await activeProject(client)).elements.R5,
    memo.start.elements.R5,
  );
  rec.check('refused object edits record nothing', await undoSnapshots(client), 0);
}
export const fieldErrors = scenario('field-errors', [
  openHouse,
  plotFieldsRefuseBadEdits,
  focusMovesOnAfterRefusal,
  escapeRestoresText,
  objectFieldsRefuseBadEdits,
]);

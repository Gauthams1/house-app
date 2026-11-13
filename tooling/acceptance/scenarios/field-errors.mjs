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
  typeInField,
  undoSnapshots,
  viewState,
} from '../ui.mjs';
const BUILD = '#house-panel-build';
const PROPS = '#house-panel-properties';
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
  if ((await viewState(client)).threeD) await clickText(client, 'button', '2D Plan');
  memo.start = await activeProject(client);
  rec.check('starts with no undo entries', await undoSnapshots(client), 0);
}
async function plotFieldsRefuseBadEdits(context) {
  const { client, rec, memo } = context;
  await openPlotFields(client);
  const plot = memo.start.plot;
  const cases = [
    [
      'Plot width',
      '5',
      refused('Plot width (m)', 'House footprint must stay inside the plot setbacks.'),
      String(plot.width),
    ],
    ['Plot depth', '', refused('Plot depth (m)', 'Enter a number.'), String(plot.depth)],
    [
      'North angle',
      '400',
      refused('North angle (°)', 'Plot north must be at most 360.'),
      String(plot.north),
    ],
  ];
  for (const entry of cases) await refuse(context, BUILD, entry);
  rec.check('the saved plot is unchanged', (await activeProject(client)).plot, plot);
  rec.check('refused plot edits record nothing', await undoSnapshots(client), 0);
}
async function focusMovesOnAfterRefusal({ client, rec }) {
  await typeInField(client, BUILD, 'Plot width', '5');
  rec.check(
    'Tab leaves a refused field and focus moves on',
    await focusedLabel(client),
    'Plot depth (m)',
  );
}
async function escapeRestoresText({ client, rec, memo }) {
  await focusField(client, BUILD, 'Plot rear');
  await insertText(client, '9');
  await press(client, 'Escape');
  rec.check(
    'Escape restores the committed text without a message',
    await fieldState(client, BUILD, 'Plot rear'),
    {
      value: String(memo.start.plot.rear),
      invalid: false,
      message: null,
    },
  );
  rec.check('Escape records nothing', await undoSnapshots(client), 0);
}
async function objectFieldsRefuseBadEdits(context) {
  const { client, rec, memo } = context;
  await openPanel(client, 'model');
  await clickText(
    client,
    '#house-panel-model button, #house-panel-model [role=button]',
    'Living and dining',
  );
  const cases = [
    ['Width', '0', refused('Width (m)', 'Width must be greater than 0.00 m.'), '10.00'],
    ['Width', '', refused('Width (m)', 'Enter a number.'), '10.00'],
    [
      'X position',
      '500',
      refused('X position (m)', 'X position must stay within ±100.00 m of the origin.'),
      '5.00',
    ],
    [
      'X position',
      '60',
      refused(
        'X position (m)',
        'Keep rooms inside the house footprint, openings on their walls and floor links valid.',
      ),
      '5.00',
    ],
  ];
  for (const entry of cases) await refuse(context, PROPS, entry);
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

import { insertText, META, press } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import {
  focusedLabel,
  goTo,
  hasProject,
  openProject,
  showView,
  viewState,
} from '../ui.mjs';
const trigger = 'button[aria-label="Project actions for test mcp"]';
const dialog = '[role=alertdialog],[role=dialog]';
const exists = (client, selector) =>
  client.evaluate(`document.querySelector(${JSON.stringify(selector)}) !== null`);
async function menuOpensWithKeyboard({ client, rec }) {
  await openProject(client, 'test mcp');
  await goTo(client, 'Projects');
  await client.evaluate(`document.querySelector(${JSON.stringify(trigger)}).focus()`);
  await press(client, 'Enter');
  rec.check(
    'Enter opens the project actions menu',
    await exists(client, '[role=menu]'),
    true,
  );
  rec.check('focus moves to its first item', await focusedLabel(client), 'Move to Trash');
}
async function confirmationStartsOnCancel({ client, rec }) {
  await press(client, 'Enter');
  rec.check('the confirmation dialog opens', await exists(client, dialog), true);
  rec.check('focus starts on Cancel', await focusedLabel(client), 'Cancel');
}
async function escapeReturnsFocus({ client, rec }) {
  await press(client, 'Escape');
  rec.check('Escape closes the dialog', await exists(client, dialog), false);
  rec.check(
    'focus returns to the actions button',
    await focusedLabel(client),
    'Project actions for test mcp',
  );
  rec.check('the project was not deleted', await hasProject(client, 'test mcp'), true);
}
async function floorShortcutsChangeFloor({ client, rec }) {
  await openProject(client, 'test mcp');
  await showView(client, 'Plan');
  await press(client, ']', META);
  rec.check('Command+] goes up one floor', (await viewState(client)).floor, 'Floor 1');
  await press(client, '[', META);
  rec.check('Command+[ goes back down', (await viewState(client)).floor, 'Ground floor');
}
/** Presses / and says, before the next frame, whether letters would go into the field. */
const slash = `(async () => {
  const init = { key: '/', bubbles: true, cancelable: true };
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', init));
  for (let i = 0; i < 20; i++) await Promise.resolve();
  return document.activeElement.getAttribute('role') === 'combobox';
})()`;
async function findTakesEveryLetter({ client, rec }) {
  rec.check('/ puts the cursor into Find at once', await client.evaluate(slash), true);
  await insertText(client, 'ground floor');
  await press(client, 'Escape');
  rec.check('Escape closes Find', await exists(client, '.find-sheet'), false);
}
export const keyboardFocus = scenario('keyboard-focus', [
  menuOpensWithKeyboard,
  confirmationStartsOnCancel,
  escapeReturnsFocus,
  floorShortcutsChangeFloor,
  findTakesEveryLetter,
]);

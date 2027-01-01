import { ask } from '../app.mjs';
import { insertText, press, sleep } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import {
  SAMPLE,
  activeProject,
  clickSelector,
  focusField,
  goTo,
  openProject,
  showView,
} from '../ui.mjs';
import { moveCar } from './project-file.mjs';
const files = ['settings', 'new', 'open', 'save', 'saveAs', 'import', 'export'];
const nameOfDialog = `document.querySelector('[role=dialog] h2')?.textContent ?? ''`;
const nameOfPage = `document.querySelector('nav[aria-label="Main"] [aria-current]').textContent.trim()`;
/** The page tells the menu what it can do just after it has changed. */
async function offered({ app }) {
  await sleep(200);
  return ask(app, 'menu');
}
async function choose({ app }, item) {
  const could = await ask(app, 'choose', item);
  await sleep(400);
  return could;
}
async function everyPageOffersFiles(context) {
  const { client, rec } = context;
  for (const page of ['Projects', 'Settings']) {
    await goTo(client, page);
    rec.check(`${page} offers files and no steps`, await offered(context), files);
  }
}
/** It stays typed behind the dialog that comes next, where Undo must not reach it. */
async function settingsHasItsOwnUndo(context) {
  const { client, rec } = context;
  await focusField(client, 'main', 'Office name');
  await insertText(client, 'Our studio');
  rec.check('a text in Settings can be undone', await offered(context), [
    ...files,
    'undo',
  ]);
}
async function newAsksForAName(context) {
  const { client, rec } = context;
  await choose(context, 'new');
  rec.check(
    'New project… asks for a name',
    await client.evaluate(nameOfDialog),
    'New project',
  );
  rec.check('a dialog leaves nothing to choose', await offered(context), []);
  // The suggested name is selected, so typing replaces it.
  await insertText(client, 'Another name');
  rec.check('what is typed in it can be undone', await offered(context), ['undo']);
  await press(client, 'Escape');
  rec.check('without the dialog all is back', await offered(context), files);
}
/** A project that was open already keeps its steps, so another one comes first. */
async function stepsFollowTheProject(context) {
  const { client, rec } = context;
  for (const name of ['Courtyard House', SAMPLE]) await openProject(client, name);
  await showView(client, 'Plan');
  await clickSelector(client, 'button[title="Fit plot"]');
  rec.check('a project begins without steps', await offered(context), files);
  context.memo.before = (await activeProject(client)).elements;
  await moveCar(client);
  rec.check('a change can be undone', await offered(context), [...files, 'undo']);
}
async function undoAndRedo(context) {
  const { client, rec, memo } = context;
  const car = async () => (await activeProject(client)).elements.F1;
  const moved = await car();
  await choose(context, 'undo');
  rec.check('Undo in the menu takes it back', await car(), memo.before.F1);
  rec.check('then only Redo is left', await offered(context), [...files, 'redo']);
  await choose(context, 'redo');
  rec.check('Redo brings it again', await car(), moved);
  await choose(context, 'undo');
}
async function settingsOpens(context) {
  const { client, rec } = context;
  await choose(context, 'settings');
  rec.check('Settings… opens Settings', await client.evaluate(nameOfPage), 'Settings');
}
export const menu = scenario('menu', [
  everyPageOffersFiles,
  settingsHasItsOwnUndo,
  newAsksForAName,
  stepsFollowTheProject,
  undoAndRedo,
  settingsOpens,
]);

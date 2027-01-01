import { ask } from '../app.mjs';
import { sleep } from '../input.mjs';
import { scenario } from '../scenario.mjs';
const usual = { width: 1280, height: 850 };
async function putSomewhere({ app, memo }) {
  memo.before = await ask(app, 'window');
  const { x, y } = memo.before;
  memo.left = await ask(app, 'place', { x: x + 24, y: y + 32, width: 1040, height: 720 });
  await sleep(300);
}
async function opensThereAgain(context) {
  const { rec, memo } = context;
  await context.restart();
  rec.check('Home opens where it was left', await ask(context.app, 'window'), memo.left);
}
async function putBack({ app, memo }) {
  await ask(app, 'place', { ...memo.before, ...usual });
  await sleep(300);
}
export const windowPlace = scenario('window-place', [
  putSomewhere,
  opensThereAgain,
  putBack,
]);

import { scenario } from '../scenario.mjs';
import { activeProject, goTo } from '../ui.mjs';
import { carInFile, moveCar, openFromFile, removeFile } from './project-file.mjs';
/** Autosave waits a moment after each change. Quitting does not wait for it. */
async function quitAtOnce(context) {
  const { client, rec, memo } = context;
  await moveCar(client);
  memo.moved = (await activeProject(client)).elements;
  rec.truthy('the car moved', memo.moved.F1.x !== memo.start);
  rec.check('the file does not have it yet', carInFile(memo), memo.start);
  rec.check('Home quits without a question', await context.quit(), true);
  rec.check('and has written it to the file before', carInFile(memo), memo.moved.F1.x);
}
async function startAgain(context) {
  await context.start();
  await goTo(context.client, 'Design');
  const { elements } = await activeProject(context.client);
  context.rec.check('the next start has it, too', elements, context.memo.moved);
}
export const quit = scenario('quit', [openFromFile, quitAtOnce, startAgain, removeFile]);

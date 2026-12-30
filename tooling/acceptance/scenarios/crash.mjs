import { sleep } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import { activeProject, goTo, waitForText } from '../ui.mjs';
import { carInFile, moveCar, openFromFile, removeFile } from './project-file.mjs';
async function work({ client, rec, memo }) {
  for (let step = 0; step < 3; step += 1) {
    await moveCar(client);
    // The pause in which autosave writes the file.
    await sleep(1600);
  }
  await waitForText(client, '#save-state', 'Saved');
  memo.saved = (await activeProject(client)).elements;
  rec.truthy('the car moved', memo.saved.F1.x !== memo.start);
  rec.check('autosave wrote it to the file', carInFile(memo), memo.saved.F1.x);
}
async function crashKeepsIt(context) {
  const { rec, memo } = context;
  await context.crash();
  await context.start();
  await goTo(context.client, 'Design');
  rec.check(
    'after a crash everything that was saved is there',
    (await activeProject(context.client)).elements,
    memo.saved,
  );
  await sleep(2500);
  rec.check('and the file is not taken back', carInFile(memo), memo.saved.F1.x);
}
export const crash = scenario('crash', [openFromFile, work, crashKeepsIt, removeFile]);

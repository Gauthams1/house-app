import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { META, drag, sleep } from '../input.mjs';
import { scenario } from '../scenario.mjs';
import {
  activeProject,
  clickSelector,
  goTo,
  openProject,
  point,
  showView,
  waitForText,
} from '../ui.mjs';
const car = '.plan-surface g.plan-element[data-id="F1"]';
const projectText = `(() => {
  const library = JSON.parse(localStorage.getItem('house-project-library-v2'));
  return JSON.stringify(library.projects.find((p) => p.id === library.activeId).file);
})()`;
/** Where Car 1 stands in the file on the disk. */
function carInFile(path) {
  const bytes = readFileSync(path);
  const text = bytes[0] === 31 ? gunzipSync(bytes).toString() : bytes.toString();
  return JSON.parse(text).elements.find((element) => element.id === 'F1').x;
}
async function openItsFile(context) {
  const { memo } = context;
  await openProject(context.client, 'test mcp');
  memo.file = join(mkdtempSync(join(tmpdir(), 'house-crash-')), 'Crash.house');
  writeFileSync(memo.file, await context.client.evaluate(projectText));
  await context.restart([memo.file]);
  await waitForText(context.client, '#save-state', 'Saved');
  memo.start = carInFile(memo.file);
}
/** With the pause in which autosave writes the file. */
async function moveCar(client) {
  const from = await point(client, car);
  const to = { x: from.x + 30, y: from.y + 10 };
  await drag(client, { from, to, modifiers: META });
  await sleep(1600);
}
async function work({ client, rec, memo }) {
  await showView(client, 'Plan');
  await clickSelector(client, 'button[title="Fit plot"]');
  for (let step = 0; step < 3; step += 1) await moveCar(client);
  await waitForText(client, '#save-state', 'Saved');
  memo.saved = (await activeProject(client)).elements;
  rec.truthy('the car moved', memo.saved.F1.x !== memo.start);
  rec.check('autosave wrote it to the file', carInFile(memo.file), memo.saved.F1.x);
}
async function crashKeepsIt(context) {
  const { rec, memo } = context;
  await context.crash();
  await goTo(context.client, 'Design');
  rec.check(
    'after a crash everything that was saved is there',
    (await activeProject(context.client)).elements,
    memo.saved,
  );
  await sleep(2500);
  rec.check('and the file is not taken back', carInFile(memo.file), memo.saved.F1.x);
  rmSync(dirname(memo.file), { recursive: true, force: true });
}
export const crash = scenario('crash', [openItsFile, work, crashKeepsIt]);

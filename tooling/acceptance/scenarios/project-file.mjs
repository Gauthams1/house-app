import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { META, drag } from '../input.mjs';
import {
  SAMPLE,
  clickSelector,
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
export function carInFile({ file }) {
  const bytes = readFileSync(file);
  const text = bytes[0] === 31 ? gunzipSync(bytes).toString() : bytes.toString();
  return JSON.parse(text).elements.find((element) => element.id === 'F1').x;
}
/** Opens the example house from a file of its own, on the plan. */
export async function openFromFile(context) {
  const { memo } = context;
  await openProject(context.client, SAMPLE);
  memo.file = join(mkdtempSync(join(tmpdir(), 'house-file-')), 'Example.house');
  writeFileSync(memo.file, await context.client.evaluate(projectText));
  await context.restart([memo.file]);
  await waitForText(context.client, '#save-state', 'Saved');
  await showView(context.client, 'Plan');
  await clickSelector(context.client, 'button[title="Fit plot"]');
  memo.start = carInFile(memo);
}
export function removeFile({ memo }) {
  rmSync(dirname(memo.file), { recursive: true, force: true });
}
export async function moveCar(client) {
  const from = await point(client, car);
  const to = { x: from.x + 30, y: from.y + 10 };
  await drag(client, { from, to, modifiers: META });
}

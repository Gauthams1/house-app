import { click, insertText, press, sleep } from './input.mjs';
/** The house with four floors that stands in every new library. */
export const SAMPLE = '4-floor house with garage';
const json = JSON.stringify;
const CENTER = `{ x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, top: r.top, width: r.width, height: r.height }`;
/** Screen centre of the first element matching a selector, scrolled into view. */
export function rect(client, selector) {
  return client.evaluate(`(() => {
    const e = document.querySelector(${json(selector)});
    if (!e) return null;
    e.scrollIntoView({ block: 'center' });
    const r = e.getBoundingClientRect();
    return ${CENTER};
  })()`);
}
export async function point(client, selector) {
  const found = await rect(client, selector);
  if (!found) throw new Error(`Missing element: ${selector}`);
  return found;
}
export function countOf(client, selector) {
  return client.evaluate(`document.querySelectorAll(${json(selector)}).length`);
}
export async function clickSelector(client, selector, modifiers = 0) {
  await click(client, await point(client, selector), modifiers);
}
/** Centre of the first element in `scope` whose text starts with (or equals) `text`. */
export function textPoint(client, scope, text, exact = false) {
  return client.evaluate(`(() => {
    const test = (t) => ${exact ? `t === ${json(text)}` : `t.startsWith(${json(text)})`};
    const e = [...document.querySelectorAll(${json(scope)})].find((x) => test(x.textContent.trim()));
    if (!e) return null;
    e.scrollIntoView({ block: 'center' });
    const r = e.getBoundingClientRect();
    return ${CENTER};
  })()`);
}
export async function waitForText(client, scope, text, timeoutMs = 10_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await textPoint(client, scope, text)) return;
    await sleep(250);
  }
  throw new Error(`Timed out waiting for "${text}" in ${scope}`);
}
export async function clickText(client, scope, text, exact = false) {
  const found = await textPoint(client, scope, text, exact);
  if (!found) throw new Error(`Missing "${text}" in ${scope}`);
  await click(client, found);
}
export async function goTo(client, page) {
  await clickText(client, 'nav[aria-label="Main"] button', page, true);
  await sleep(900);
}
const projectButton = '.home button';
/** Whether the Projects page offers the project, as the open one or on the shelf. */
export async function hasProject(client, name) {
  const found = [`Continue ${name}`, `Open ${name}`].map((text) =>
    textPoint(client, projectButton, text),
  );
  return (await Promise.all(found)).some(Boolean);
}
/** Opens a project with nothing selected. One that is open already goes on as it was left. */
export async function openProject(client, name) {
  await goTo(client, 'Projects');
  const open = await textPoint(client, projectButton, `Continue ${name}`);
  await clickText(client, projectButton, `${open ? 'Continue' : 'Open'} ${name}`);
  await sleep(900);
  await goTo(client, 'Design');
  await press(client, 'Escape');
}
/** Goes through the New project dialog with its suggested model. */
export async function createProject(client, name) {
  await goTo(client, 'Projects');
  await clickText(client, 'button', 'New project', true);
  await sleep(500);
  await client.evaluate('document.activeElement.select()');
  await insertText(client, name);
  await clickText(client, '[role=dialog] button', 'Create project', true);
  await sleep(1500);
}
/** The active project as persisted by the app, reduced to what checks need. */
export function activeProject(client) {
  return client.evaluate(`(() => {
    const library = JSON.parse(localStorage.getItem('house-project-library-v2'));
    const p = library.projects.find((x) => x.id === library.activeId);
    const place = (e) => ({ x: e.x, y: e.y, level: e.levelId ?? null });
    return {
      name: p.file.name,
      plot: p.file.building ? p.file.building.plot : null,
      elements: Object.fromEntries(p.file.elements.map((e) => [e.id, place(e)])),
    };
  })()`);
}
/** Steps that Undo can take back. -1 while the design is not on screen. */
export function undoSnapshots(client) {
  return client.evaluate(
    `Number(document.querySelector('[data-undo-steps]')?.dataset.undoSteps ?? -1)`,
  );
}
export function pageText(client, pattern) {
  return client.evaluate(
    `(document.body.innerText.match(new RegExp(${json(pattern)}, 'g')) || []).join(' | ')`,
  );
}
export async function clickUndo(client) {
  await clickSelector(client, 'button[aria-label="Undo"]');
  await sleep(500);
}
const CHOSEN_VIEW = '[role=group][aria-label="Drawing"] button[aria-pressed=true]';
/** The floor on screen, by name, and whether it is seen in 3D. */
export function viewState(client) {
  return client.evaluate(`({
    floor: document.querySelector('[data-floor][aria-pressed=true]')?.dataset.floor ?? '',
    threeD: document.querySelector(${json(CHOSEN_VIEW)})?.textContent.trim() === '3D',
  })`);
}
/** Shows 'Plan' or '3D'. */
export async function showView(client, name) {
  await clickText(client, '[role=group][aria-label="Drawing"] button', name, true);
}
function fieldScript(panel, label, body) {
  return `(() => {
    const l = [...document.querySelectorAll(${json(`${panel} label`)})]
      .find((x) => x.textContent.trim().startsWith(${json(label)}));
    const input = l.querySelector('input') ?? l.control;
    ${body}
  })()`;
}
export function fieldState(client, panel, label) {
  return client.evaluate(
    fieldScript(
      panel,
      label,
      `const id = input.getAttribute('aria-describedby');
       return {
         value: input.value,
         invalid: input.getAttribute('aria-invalid') === 'true',
         message: id ? document.getElementById(id).textContent : null,
       };`,
    ),
  );
}
export async function focusField(client, panel, label) {
  const body = `input.scrollIntoView({ block: 'center' }); const r = input.getBoundingClientRect(); return ${CENTER};`;
  await click(client, await client.evaluate(fieldScript(panel, label, body)));
  await client.evaluate('document.activeElement.select()');
}
export async function typeInField(client, panel, label, text) {
  await focusField(client, panel, label);
  if (text === '') await press(client, 'Backspace');
  else await insertText(client, text);
  await press(client, 'Tab');
  await sleep(300);
}
export function focusedLabel(client) {
  return client.evaluate(
    `(() => { const a = document.activeElement; return a.closest('label')?.textContent.trim() ?? a.getAttribute('aria-label') ?? a.textContent.trim(); })()`,
  );
}
async function expandDisclosure(client, panel, text) {
  const trigger = await client.evaluate(`(() => {
    const b = [...document.querySelectorAll(${json(`${panel} [data-slot=collapsible-trigger]`)})]
      .find((x) => x.textContent.includes(${json(text)}));
    if (!b || b.getAttribute('aria-expanded') === 'true') return null;
    b.scrollIntoView({ block: 'center' });
    const r = b.getBoundingClientRect();
    return ${CENTER};
  })()`);
  if (trigger) await click(client, trigger);
  await sleep(300);
}
/** Brings a panel to the front: by its tab, or by its icon while the tray is put away. */
export async function openPanel(client, name) {
  const selector = await client.evaluate(`(() => {
    const [tab, icon] = ['tab', 'rail'].map((part) => '#house-' + part + '-${name}');
    const element = document.querySelector(tab);
    const open = element?.checkVisibility() && element.getAttribute('aria-selected') === 'true';
    return open ? '' : element?.checkVisibility() ? tab : icon;
  })()`);
  if (selector) await clickSelector(client, selector);
  await sleep(500);
}
export async function openPlotFields(client) {
  await openPanel(client, 'build');
  await expandDisclosure(client, '#house-panel-build', 'Plot, house & floors');
}

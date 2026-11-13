import { setTimeout as sleep } from 'node:timers/promises';
export { sleep };
export const META = 4;
const KEYS = {
  Escape: { code: 'Escape', vk: 27 },
  Enter: { code: 'Enter', vk: 13, text: '\r' },
  Tab: { code: 'Tab', vk: 9 },
  Backspace: { code: 'Backspace', vk: 8 },
  '[': { code: 'BracketLeft', vk: 219 },
  ']': { code: 'BracketRight', vk: 221 },
};
/** Evenly spaced pointer positions from `from` (exclusive) to `to` (inclusive). */
export function dragPath(from, to, steps) {
  return Array.from({ length: steps }, (_, i) => ({
    x: from.x + ((to.x - from.x) * (i + 1)) / steps,
    y: from.y + ((to.y - from.y) * (i + 1)) / steps,
  }));
}
export function mouse(client, type, point, { modifiers = 0, buttons } = {}) {
  return client.send('Input.dispatchMouseEvent', {
    type,
    x: point.x,
    y: point.y,
    button: 'left',
    buttons: buttons ?? (type === 'mouseReleased' ? 0 : 1),
    clickCount: 1,
    modifiers,
  });
}
export async function click(client, point, modifiers = 0) {
  await mouse(client, 'mouseMoved', point, { modifiers, buttons: 0 });
  await mouse(client, 'mousePressed', point, { modifiers });
  await mouse(client, 'mouseReleased', point, { modifiers });
  await sleep(250);
}
async function playPath(client, points, modifiers) {
  for (const point of points) {
    await mouse(client, 'mouseMoved', point, { modifiers });
    await sleep(30);
  }
}
/** A real-timing pointer drag; `beforeRelease` runs while the button is still down. */
export async function drag(client, options) {
  const { from, to, modifiers = 0, steps = 8, beforeRelease } = options;
  await mouse(client, 'mouseMoved', from, { modifiers, buttons: 0 });
  await mouse(client, 'mousePressed', from, { modifiers });
  await sleep(200);
  await playPath(client, dragPath(from, to, steps), modifiers);
  if (beforeRelease) await beforeRelease();
  await mouse(client, 'mouseReleased', to, { modifiers });
  await sleep(400);
}
export async function press(client, name, modifiers = 0) {
  const { code, vk, text } = KEYS[name];
  const base = { key: name, code, windowsVirtualKeyCode: vk, modifiers };
  const down = text
    ? { type: 'keyDown', text, unmodifiedText: text, ...base }
    : { type: 'rawKeyDown', ...base };
  await client.send('Input.dispatchKeyEvent', down);
  await client.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  await sleep(250);
}
export function insertText(client, text) {
  return client.send('Input.insertText', { text });
}

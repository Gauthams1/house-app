import { expect, it } from 'vitest';
import { dragPath, mouse, press } from './input.mjs';
function recorder() {
  const sent = [];
  return {
    sent,
    send: (method, params) => Promise.resolve(sent.push({ method, params })),
  };
}
it('builds an evenly spaced path that ends exactly on the target', () => {
  const path = dragPath({ x: 10, y: 20 }, { x: 18, y: 12 }, 4);
  expect(path).toEqual([
    { x: 12, y: 18 },
    { x: 14, y: 16 },
    { x: 16, y: 14 },
    { x: 18, y: 12 },
  ]);
});
it('sends modifier flags and button state with every mouse event', async () => {
  const client = recorder();
  await mouse(client, 'mousePressed', { x: 1, y: 2 }, { modifiers: 4 });
  await mouse(client, 'mouseReleased', { x: 1, y: 2 }, { modifiers: 4 });
  await mouse(client, 'mouseMoved', { x: 1, y: 2 }, { buttons: 0 });
  expect(
    client.sent.map((e) => [e.params.type, e.params.buttons, e.params.modifiers]),
  ).toEqual([
    ['mousePressed', 1, 4],
    ['mouseReleased', 0, 4],
    ['mouseMoved', 0, 0],
  ]);
});
it('activates buttons with a character key and sends plain keys raw', async () => {
  const client = recorder();
  await press(client, 'Enter');
  await press(client, 'Escape');
  await press(client, ']', 4);
  expect(client.sent.map((e) => e.params.type)).toEqual([
    'keyDown',
    'keyUp',
    'rawKeyDown',
    'keyUp',
    'rawKeyDown',
    'keyUp',
  ]);
  expect(client.sent[0].params.text).toBe('\r');
  expect(client.sent[4].params).toMatchObject({ code: 'BracketRight', modifiers: 4 });
});

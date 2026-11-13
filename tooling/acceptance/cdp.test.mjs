import { expect, it } from 'vitest';
import { createClient, openClient } from './cdp.mjs';
function fakeSocket(reply) {
  const socket = {
    sent: [],
    closed: false,
    send(text) {
      const request = JSON.parse(text);
      socket.sent.push(request);
      Promise.resolve().then(() => {
        socket.onmessage({ data: JSON.stringify({ id: request.id, ...reply(request) }) });
      });
    },
    close() {
      socket.closed = true;
    },
  };
  return socket;
}
it('correlates replies with requests by id, even out of order', async () => {
  const socket = fakeSocket((request) => ({ result: { echoed: request.method } }));
  const client = createClient(socket);
  const [a, b] = await Promise.all([
    client.send('A.one'),
    client.send('B.two', { x: 1 }),
  ]);
  expect([a.echoed, b.echoed]).toEqual(['A.one', 'B.two']);
  expect(socket.sent.map((r) => r.id)).toEqual([1, 2]);
  expect(socket.sent[1].params).toEqual({ x: 1 });
});
it('rejects with the protocol error message', async () => {
  const client = createClient(fakeSocket(() => ({ error: { message: 'No target' } })));
  await expect(client.send('Page.nothing')).rejects.toThrow('No target');
});
it('evaluates by value and surfaces page exceptions', async () => {
  const ok = createClient(fakeSocket(() => ({ result: { result: { value: 42 } } })));
  await expect(ok.evaluate('6 * 7')).resolves.toBe(42);
  const sent = [];
  const bad = createClient(
    fakeSocket((request) => {
      sent.push(request.params);
      return {
        result: {
          exceptionDetails: { text: 'boom', exception: { description: 'Error: boom' } },
        },
      };
    }),
  );
  await expect(bad.evaluate('throw new Error("boom")')).rejects.toThrow('Error: boom');
  expect(sent[0]).toMatchObject({ awaitPromise: true, returnByValue: true });
});
it('focuses the window when it connects', async () => {
  const socket = fakeSocket(() => ({ result: {} }));
  const create = () => {
    Promise.resolve().then(() => socket.onopen());
    return socket;
  };
  const client = await openClient('ws://example.invalid', create);
  expect(socket.sent.map((r) => r.method)).toEqual([
    'Page.bringToFront',
    'Emulation.setFocusEmulationEnabled',
  ]);
  client.close();
  expect(socket.closed).toBe(true);
});

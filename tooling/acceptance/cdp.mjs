// Minimal Chrome DevTools Protocol client for driving the real Electron renderer.
// The socket is injected so the client can be unit tested without a browser.
function settle(pending, reply) {
  const entry = pending.get(reply.id);
  if (!entry) return;
  pending.delete(reply.id);
  if (reply.error) entry.reject(new Error(reply.error.message));
  else entry.resolve(reply.result);
}
async function evaluate(send, expression) {
  const reply = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (reply.exceptionDetails) {
    const { exception, text } = reply.exceptionDetails;
    throw new Error(exception?.description ?? text);
  }
  return reply.result.value;
}
export function createClient(socket) {
  let counter = 0;
  const pending = new Map();
  socket.onmessage = (message) => {
    settle(pending, JSON.parse(String(message.data)));
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      counter += 1;
      pending.set(counter, { resolve, reject });
      socket.send(JSON.stringify({ id: counter, method, params }));
    });
  return {
    send,
    evaluate: (expression) => evaluate(send, expression),
    close: () => {
      socket.close();
    },
  };
}
export async function openSocket(url, create = (target) => new WebSocket(target)) {
  const socket = create(url);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  return socket;
}
/** Opens a client and focuses the window; an unfocused window throttles input. */
export async function openClient(url, create) {
  const client = createClient(await openSocket(url, create));
  await client.send('Page.bringToFront');
  await client.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  return client;
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;

/**
 * A stand-in for the Messages API that returns the recorded assistant turns in order.
 * The local loop then runs the recorded tool calls against a fresh real server, so a
 * replay costs nothing and still exercises the server and the oracle.
 */
export function replayClient(run) {
  let next = 0;
  const create = () => {
    const turn = run.assistant[next];
    next += 1;
    if (!turn)
      return Promise.reject(new Error('Recorded transcript has no further turn'));
    return Promise.resolve({
      content: turn.content,
      stop_reason: turn.stop_reason,
      usage: turn.usage,
    });
  };
  return { messages: { create }, beta: { messages: { create } } };
}
const normal = (text) => String(text).replace(UUID, '<uuid>');

/** Indexes where a fresh result differs from the recorded one (delivery ids ignored). */
export function driftBetween(recorded, actual) {
  const drift = [];
  const count = Math.max(recorded.length, actual.length);
  for (let i = 0; i < count; i += 1) {
    const before = recorded[i];
    const after = actual[i];
    if (!before || !after || normal(before.text) !== normal(after.text))
      drift.push({ index: i, name: (after ?? before).name });
  }
  return drift;
}

/** A scenario is an ordered list of small async steps that share one context. */
export function scenario(name, steps) {
  return {
    name,
    async run(context) {
      for (const step of steps) await step(context);
    },
  };
}
export function changedIds(before, after) {
  return Object.keys(after)
    .filter((id) => JSON.stringify(after[id]) !== JSON.stringify(before[id]))
    .sort();
}

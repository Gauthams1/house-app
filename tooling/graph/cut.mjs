const escapeSegment = (text) =>
  text.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');

/** Convert a file glob (`*` within a segment, `**` across) to a RegExp. */
export function globToRegExp(glob) {
  return new RegExp(`^${glob.split('**').map(escapeSegment).join('.*')}$`);
}

export function matching(files, globs) {
  const patterns = globs.map(globToRegExp);
  return files.filter((file) => patterns.some((p) => p.test(file)));
}

/** Smallest downward-closed set: the seeds plus everything they import. */
export function closure(graph, seeds) {
  const seen = new Set();
  const queue = [...seeds];
  while (queue.length > 0) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    queue.push(...(graph.get(file) ?? []));
  }
  return [...seen].sort();
}

function edgesBetween(graph, from, to) {
  return from.flatMap((file) =>
    (graph.get(file) ?? [])
      .filter((target) => to.has(target))
      .map((target) => ({ from: file, to: target })),
  );
}

/**
 * Cutting `inside` into a lower package works only when it never imports the
 * rest: `leaving` must be empty. `entering` are the imports the rest of the
 * package will make into the new package (they become public API).
 */
export function analyseCut(graph, inside) {
  const members = new Set(inside);
  const rest = new Set([...graph.keys()].filter((file) => !members.has(file)));
  return {
    inside: [...members].sort(),
    leaving: edgesBetween(graph, [...members], rest),
    entering: edgesBetween(graph, [...rest], members),
  };
}

/** Edge counts between top-level folders (root files are grouped as `.`). */
export function folderEdges(graph) {
  const area = (file) => (file.includes('/') ? file.split('/')[0] : '.');
  const counts = new Map();
  for (const [file, targets] of graph) {
    for (const target of targets) {
      const key = `${area(file)} -> ${area(target)}`;
      if (area(file) !== area(target)) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

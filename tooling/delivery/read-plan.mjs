import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
function json(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}
function ticketFiles(path) {
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const next = join(path, entry.name);
    return entry.isDirectory()
      ? ticketFiles(next)
      : entry.name.endsWith('.json')
        ? [next]
        : [];
  });
}
export function readDeliveryPlan() {
  const directory = join(root, 'docs/delivery/batches');
  return {
    plan: json(join(root, 'docs/delivery/plan.json')),
    batches: readdirSync(directory)
      .filter((name) => name.endsWith('.json'))
      .map((name) => json(join(directory, name))),
    tickets: ticketFiles(join(root, 'docs/tickets')).map(json),
  };
}

export interface ObservedClient {
  name: string;
  version: string;
  lastSeenAt: number;
}
const clients = new Map<string, ObservedClient>();
export function observeClient(value: unknown): void {
  if (!value || typeof value !== 'object') return;
  const info = (value as { clientInfo?: unknown }).clientInfo;
  if (!info || typeof info !== 'object') return;
  const client = info as { name?: unknown; version?: unknown };
  if (typeof client.name !== 'string' || client.name === 'House connection check') return;
  remember(client.name.slice(0, 80), client.version);
}
function remember(name: string, version: unknown): void {
  if (!clients.has(name) && clients.size >= 8)
    clients.delete(clients.keys().next().value ?? '');
  clients.set(name, {
    name,
    version: typeof version === 'string' ? version.slice(0, 80) : '',
    lastSeenAt: Date.now(),
  });
}
export function observedClients(): ObservedClient[] {
  return [...clients.values()];
}
export function resetObservedClients(): void {
  clients.clear();
}

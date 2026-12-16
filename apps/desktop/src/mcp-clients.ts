export interface ObservedClient {
  name: string;
  version: string;
  lastSeenAt: number;
}
export interface ClientRegistryDeps {
  now: () => number;
}
const maxClients = 8;
export class ClientRegistry {
  private readonly clients = new Map<string, ObservedClient>();
  constructor(private readonly deps: ClientRegistryDeps) {}
  observe(value: unknown): void {
    if (!value || typeof value !== 'object') return;
    const info = (value as { clientInfo?: unknown }).clientInfo;
    if (!info || typeof info !== 'object') return;
    const client = info as { name?: unknown; version?: unknown };
    if (typeof client.name !== 'string' || client.name === 'Home connection check')
      return;
    this.remember(client.name.slice(0, 80), client.version);
  }
  list(): ObservedClient[] {
    return [...this.clients.values()];
  }
  reset(): void {
    this.clients.clear();
  }
  private remember(name: string, version: unknown): void {
    if (!this.clients.has(name) && this.clients.size >= maxClients)
      this.clients.delete(this.clients.keys().next().value ?? '');
    this.clients.set(name, {
      name,
      version: typeof version === 'string' ? version.slice(0, 80) : '',
      lastSeenAt: this.deps.now(),
    });
  }
}
export function createClientRegistry(
  deps: Partial<ClientRegistryDeps> = {},
): ClientRegistry {
  return new ClientRegistry({ now: (): number => Date.now(), ...deps });
}
export const sharedClientRegistry = createClientRegistry();
export function observeClient(value: unknown): void {
  sharedClientRegistry.observe(value);
}
export function observedClients(): ObservedClient[] {
  return sharedClientRegistry.list();
}
export function resetObservedClients(): void {
  sharedClientRegistry.reset();
}

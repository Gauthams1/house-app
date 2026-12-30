import { mcpClients } from '@house/desktop-bridge';
import type { ObservedClient } from '@house/desktop-bridge';
export interface AssistantRow {
  name: string;
  connected: boolean;
}
/** Assistants write their names in their own way, such as "claude-code". */
const plain = (name: string): string => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** The assistants that Home helps to set up, then everything else that has connected. */
export function assistantRows(clients: ObservedClient[]): AssistantRow[] {
  const isKnown = (known: string, name: string): boolean =>
    plain(name).startsWith(plain(known));
  const known = mcpClients.map((name) => ({
    name,
    connected: clients.some((client) => isKnown(name, client.name)),
  }));
  const others = clients
    .map(({ name }) => name.trim() || 'Unnamed assistant')
    .filter((name) => !mcpClients.some((known) => isKnown(known, name)));
  return [...known, ...[...new Set(others)].map((name) => ({ name, connected: true }))];
}
function connectedText(names: string[]): string {
  if (!names.length) return 'No assistant has connected yet.';
  if (names.length > 3) return `${String(names.length)} assistants have connected.`;
  const last = names.at(-1) ?? '';
  const first = names.slice(0, -1).join(', ');
  return first ? `${first} and ${last} have connected.` : `${last} has connected.`;
}
/** Whether assistants may connect to Home, and which of them have. */
export function accessText(running: boolean, rows: AssistantRow[]): string {
  if (!running) return 'Assistant access is off. Turn it on in Settings → Connections.';
  const names = rows.filter((row) => row.connected).map((row) => row.name);
  return `Assistant access is on, on this Mac only. ${connectedText(names)}`;
}

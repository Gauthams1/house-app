export interface AppSession {
  page: 'home' | 'design' | 'settings';
  tab: string;
  view: 'plan' | '3d';
  selected: string;
}
let session: AppSession = { page: 'home', tab: 'general', view: 'plan', selected: '' };
const listeners = new Set<() => void>();
export function appSession(): AppSession {
  return session;
}
export function subscribeAppSession(listener: () => void): () => void {
  listeners.add(listener);
  return (): void => {
    listeners.delete(listener);
  };
}
export function changeAppSession(change: Partial<AppSession>): void {
  const next = { ...session, ...change };
  if (JSON.stringify(next) === JSON.stringify(session)) return;
  session = next;
  for (const listener of listeners) listener();
}

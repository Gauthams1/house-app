import { Observable } from './observable';

export interface AppSession {
  page: 'home' | 'design' | 'settings';
  tab: string;
  view: 'plan' | '3d';
  selected: string;
}
const sameSession = (a: AppSession, b: AppSession): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

/** One renderer session: page, tab, view and selection. */
export class AppSessionStore {
  private readonly state = new Observable<AppSession>(
    { page: 'home', tab: 'general', view: 'plan', selected: '' },
    sameSession,
  );
  readonly get = this.state.get;
  readonly subscribe = this.state.subscribe;
  change(change: Partial<AppSession>): void {
    this.state.update((current): AppSession => ({ ...current, ...change }));
  }
}
const session = new AppSessionStore();
export function appSession(): AppSession {
  return session.get();
}
export function subscribeAppSession(listener: () => void): () => void {
  return session.subscribe(listener);
}
export function changeAppSession(change: Partial<AppSession>): void {
  session.change(change);
}

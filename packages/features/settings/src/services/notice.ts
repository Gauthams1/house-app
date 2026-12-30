import { Observable } from '@house/editor-react';
/** How long a message stays before it goes away by itself. */
const SHOWN = 2400;
/** The latest message for the app bar. Problems stay until the next message. */
export class Notice {
  private readonly text = new Observable('');
  private timer: ReturnType<typeof setTimeout> | undefined;
  readonly get = this.text.get;
  readonly subscribe = this.text.subscribe;
  say(message: string, lasting = false): void {
    clearTimeout(this.timer);
    this.text.set(message);
    if (lasting) return;
    this.timer = setTimeout((): void => {
      this.text.set('');
    }, SHOWN);
  }
}
export const notice = new Notice();
/** After every saved change: what went wrong with the storage, or that it is saved. */
export function saySaved(problem: string): void {
  notice.say(problem || 'Saved on this device', Boolean(problem));
}

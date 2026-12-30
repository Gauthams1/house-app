import { setTimeout as pause } from 'node:timers/promises';
import { app } from 'electron';
import type { BrowserWindow } from 'electron';
import type { ClosingAnswer } from '@house/desktop-bridge';
import type { AppSnapshot } from '@house/project-model';
import { queueFileTask } from './files/file-queue';
/** How long the page may take to answer, and then a file to be written, in milliseconds. */
const PATIENCE = 3000;
type OpenProject = Pick<AppSnapshot, 'activeProjectId' | 'readOnly'>;
/** Without an open project, or in view only, there is nothing that could be lost. */
export function canLose(state: OpenProject | undefined): boolean {
  return Boolean(state?.activeProjectId) && !state?.readOnly;
}
interface ClosingDeps {
  /** The page puts the last change in its place, or asks a person. */
  ask: () => void;
  /** Puts on the disk what the main process has. */
  keep: () => Promise<unknown>;
  /** Shows the window to the person who has to decide. */
  show: () => void;
  /** By force when the page no longer answers. */
  close: (force: boolean) => void;
  quit: () => void;
}
/** Every way to close and to quit comes here. Nothing is lost by it, and it never hangs. */
export class WindowClosing {
  private state: OpenProject | undefined;
  private step: 'open' | 'asked' | 'going' | 'free' = 'open';
  private waiting: ReturnType<typeof setTimeout> | undefined;
  private quits = false;
  constructor(private readonly deps: ClosingDeps) {}
  know(state: OpenProject): void {
    this.state = state;
  }
  /** The window closes because someone quits Home, or because the Mac restarts. */
  quit(): void {
    this.quits = true;
  }
  /** Whether the window may close now. If not, its page has been asked. */
  request(): boolean {
    if (this.step === 'free' || !canLose(this.state)) return true;
    if (this.step === 'going') return false;
    this.step = 'asked';
    this.waiting ??= setTimeout(() => void this.letGo(true), PATIENCE);
    this.deps.ask();
    return false;
  }
  answer(answer: ClosingAnswer): void {
    if (this.step !== 'asked') return;
    this.stopWaiting();
    if (answer === 'close') void this.letGo(false);
    else if (answer === 'ask') this.deps.show();
    else this.stay();
  }
  /** Electron forgets that it was quitting when a window does not close at once. */
  closed(): void {
    this.stopWaiting();
    if (this.quits) this.deps.quit();
  }
  private stay(): void {
    this.step = 'open';
    this.quits = false;
  }
  private stopWaiting(): void {
    clearTimeout(this.waiting);
    this.waiting = undefined;
  }
  private async letGo(force: boolean): Promise<void> {
    this.step = 'going';
    await this.deps.keep();
    this.step = 'free';
    this.deps.close(force);
  }
}
let current: WindowClosing | undefined;
export function guardClosing(window: BrowserWindow): void {
  const closing = new WindowClosing(depsOf(window));
  const quitting = (): void => {
    closing.quit();
  };
  app.on('before-quit', quitting);
  window.on('close', (event): void => {
    if (!closing.request()) event.preventDefault();
  });
  window.on('closed', (): void => {
    app.off('before-quit', quitting);
    current = undefined;
    closing.closed();
  });
  current = closing;
}
function depsOf(window: BrowserWindow): ClosingDeps {
  return {
    ask: (): void => {
      window.webContents.send('house:file-action', 'close');
    },
    keep: (): Promise<unknown> => {
      window.webContents.session.flushStorageData();
      // A file that is just being written. A drive that does not answer must not stop Home.
      return Promise.race([queueFileTask(() => Promise.resolve()), pause(PATIENCE)]);
    },
    show: (): void => {
      if (window.isMinimized()) window.restore();
      window.show();
    },
    close: (force): void => {
      if (force) window.destroy();
      else window.close();
    },
    quit: (): void => {
      app.quit();
    },
  };
}
export function knowOpenProject(state: OpenProject): void {
  current?.know(state);
}
export function answerClosing(value: unknown): void {
  if (value !== 'close' && value !== 'ask' && value !== 'stay')
    throw new Error('Invalid answer');
  current?.answer(value);
}

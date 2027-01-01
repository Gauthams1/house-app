import { useEffect } from 'react';
import { appSession, subscribeAppSession, undoPlace } from '@house/editor-react';
import { editRedone, editUndone } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { menuChoices } from '@house/desktop-bridge';
import type { MenuChoice } from '@house/desktop-bridge';
import { activeProjectId, subscribeProjects } from '../projects/project-library';
import { fileSession, subscribeFiles } from './file-session';
type Step = 'undo' | 'redo';
const DIALOG =
  '[data-slot=dialog-content][data-open],[data-slot=alert-dialog-content][data-open]';
/** A dialog waits for an answer. The list of Find lies on top too, but asks nothing. */
export function isAsked(): boolean {
  return document.querySelector(DIALOG) !== null;
}
/** The undo of a field itself. A page has no newer way to ask for it. */
function typing(): {
  queryCommandEnabled: (step: Step) => boolean;
  execCommand: (step: Step) => boolean;
} {
  return document;
}
const isTyping = (): boolean => undoPlace(document.activeElement) === 'text';
/** What the menu of the desktop app can ask for now. It shows everything else grey. */
export function menuOffer(store: EditorStore): MenuChoice[] {
  const { readOnly } = store.getState().workspace;
  const free = !isAsked() && !fileSession().busy;
  const project = free && activeProjectId() !== '';
  const can: Record<MenuChoice, boolean> = {
    new: free && !readOnly,
    ...{ open: free, import: free, settings: free },
    save: project && !readOnly,
    ...{ saveAs: project, export: project },
    undo: canStep(store, 'undo', project),
    redo: canStep(store, 'redo', project),
  };
  return menuChoices.filter((choice) => can[choice]);
}
function canStep(store: EditorStore, step: Step, project: boolean): boolean {
  if (isTyping()) return typing().queryCommandEnabled(step);
  const { past, future, readOnly } = store.getState().workspace;
  if (!project || readOnly || appSession().page !== 'design') return false;
  return (step === 'undo' ? past : future).length > 0;
}
/** Undo in the menu is for what someone typed at this place, or else for the project. */
export function takeStep(store: EditorStore, step: Step): void {
  if (!menuOffer(store).includes(step)) return;
  if (isTyping()) typing().execCommand(step);
  else store.dispatch(step === 'undo' ? editUndone() : editRedone());
}
/** Whatever can change the offer. Dialogs are put at the end of the page. */
function watch(store: EditorStore, look: () => void): () => void {
  const over = new AbortController();
  for (const type of ['focusin', 'focusout', 'input', 'keyup'])
    document.addEventListener(type, look, { signal: over.signal });
  const dialogs = new MutationObserver(look);
  dialogs.observe(document.body, { childList: true });
  const stops = [
    store.subscribe(look),
    ...[subscribeAppSession, subscribeProjects, subscribeFiles].map((on) => on(look)),
  ];
  return (): void => {
    over.abort();
    dialogs.disconnect();
    for (const stop of stops) stop();
  };
}
/** Tells the menu what it can ask for, each time that has changed. */
export function useMenuOffer(store: EditorStore): void {
  useEffect(() => {
    const offer = window.houseDesktop?.files?.offerInMenu;
    if (!offer) return;
    let told: string | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Later, and once for all that happens now: what someone types can be taken back only
    // after its event, and a dialog goes with the next picture.
    const look = (): void => {
      timer ??= setTimeout((): void => {
        timer = undefined;
        const now = menuOffer(store);
        if (now.join() === told) return;
        told = now.join();
        void offer(now);
      });
    };
    const stop = watch(store, look);
    look();
    return (): void => {
      clearTimeout(timer);
      stop();
    };
  }, [store]);
}

import { CHANGED_OUTSIDE } from '@house/desktop-bridge';
import type { ProjectFileInfo } from '@house/desktop-bridge';
import type { FileAction, FileProblem } from './file-session';
/** What the bar says. Unsaved means that nothing happens until someone saves. */
export type SavingState = 'saved' | 'saving' | 'unsaved';
interface FileFacts {
  file: ProjectFileInfo;
  dirty: boolean;
  autosave: boolean;
  failed: boolean;
}
/** Home writes to its own kind of file without asking. For others it asks where to. */
export function savesQuietly(file: ProjectFileInfo | null | undefined): boolean {
  return Boolean(file?.path.toLowerCase().endsWith('.house'));
}
/** A project with a file: it is written a moment after each change, unless that is off or failed. */
export function fileSaving({ file, dirty, autosave, failed }: FileFacts): SavingState {
  if (!dirty) return 'saved';
  return autosave && !failed && savesQuietly(file) ? 'saving' : 'unsaved';
}
interface DeviceFacts {
  /** Home may keep projects on this device. */
  keeps: boolean;
  autosave: boolean;
  /** There are changes that are only in memory. */
  pending: boolean;
  failed: boolean;
}
/** A project without a file: this device keeps every change at once. */
export function deviceSaving(facts: DeviceFacts): SavingState {
  if (!facts.keeps || facts.failed) return 'unsaved';
  return facts.autosave || !facts.pending ? 'saved' : 'unsaved';
}
/** The reason in an error, without what the way between two processes adds to it. */
function reasonOf(error: unknown): string {
  const text = error instanceof Error ? error.message : '';
  return text.replace(/^Error invoking remote method '[^']*': (?:\w*Error: )?/, '');
}
export function problemOf(error: unknown): FileProblem['kind'] {
  return reasonOf(error).endsWith(CHANGED_OUTSIDE) ? 'changed' : 'write';
}
export interface SavingFailure {
  title: string;
  text: string;
  /** What the button that writes it after all says. */
  retry: string;
}
/** What the bar says about a file that is behind. */
export function fileFailure(
  { kind }: FileProblem,
  { file, autosave }: { file: ProjectFileInfo | null; autosave: boolean },
): SavingFailure {
  if (kind === 'changed')
    return {
      title: autosave ? 'Autosave has stopped.' : 'Not saved.',
      text: `${file?.name ?? 'The file'} was changed outside Home. Save replaces that with the project you see here.`,
      retry: 'Save',
    };
  return {
    title: 'Saving failed.',
    text: `Home can't write to ${file?.path ?? 'the project file'}. Your changes are safe while Home stays open.`,
    retry: 'Try again',
  };
}
/** Home did not try to write, so there is nothing wrong with the file. */
export function isRefused(error: unknown): boolean {
  return /^Read-only|^Project changed/.test(reasonOf(error));
}
/** Reasons that are written for people. All others are technical. */
const written =
  /newer version of Home|^Project changed|^Read-only|to a file first|^Home keeps up to|^There is no room|^Storage on this device|changed outside Home\.$/;
const failures: Record<FileAction, string> = {
  open: "This file can't be read as a Home project.",
  import: "This file can't be read as a Home project.",
  save: "Home can't write to the project file.",
  saveAs: "Home can't write there. Choose another folder.",
  export: "Home can't write a copy there. Choose another folder.",
};
/** One sentence about a file action that failed. */
export function failureText(action: FileAction, error: unknown): string {
  const reason = reasonOf(error);
  return written.test(reason) ? reason : failures[action];
}

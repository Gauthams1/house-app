export interface ProjectFileInfo {
  name: string;
  path: string;
  digest: string;
}
export interface ProjectFileChoice extends ProjectFileInfo {
  text: string;
  ticket: string;
  projectId?: string;
}
export interface ProjectFileSave {
  projectId: string;
  text: string;
  /** Autosave never asks: it writes only to the file Home knows, and only if that is untouched. */
  mode: 'save' | 'saveAs' | 'export' | 'autosave';
  /** Save writes over a file that was changed outside Home only after someone was told. */
  replace?: boolean;
}
/** Ends the message of a save that would write over someone else's work. */
export const CHANGED_OUTSIDE = 'was changed outside Home.';
export interface ProjectFileAge {
  projectId: string;
  /** When the copy in Home was last changed, in milliseconds. */
  keptAt: number;
}
export type ProjectFileAction = 'open' | 'import' | 'save' | 'saveAs' | 'export';
/** What someone can choose in the menu of the desktop app, for the page to do. */
export const menuChoices = [
  ...(['new', 'open', 'import', 'settings', 'save', 'saveAs', 'export'] as const),
  ...(['undo', 'redo'] as const),
] as const;
export type MenuChoice = (typeof menuChoices)[number];
/** What the page is asked for. Close comes from every way to quit. */
export type MenuAction = MenuChoice | 'close';
/** Nothing is lost when the window closes, a person is being asked, or the person said no. */
export type ClosingAnswer = 'close' | 'ask' | 'stay';
export interface ProjectFileBridge {
  cancelPending?: () => Promise<void>;
  onAction?: (callback: (action: MenuAction) => void) => () => void;
  /**
   * What the page can do now. The menu shows everything else grey. What waits for the page
   * comes as an action after that: a choice made without a window, a file from the Finder.
   */
  offerInMenu?: (choices: readonly MenuChoice[]) => Promise<void>;
  /** The window waits for this after the action `close`. */
  answerClosing?: (answer: ClosingAnswer) => Promise<void>;
  choose: () => Promise<ProjectFileChoice | null>;
  bind: (request: { projectId: string; ticket: string }) => Promise<ProjectFileInfo>;
  info: (projectId: string) => Promise<ProjectFileInfo | null>;
  /** The text of the project's file, when Home wrote that after it last kept the project. */
  newer?: (request: ProjectFileAge) => Promise<string | null>;
  save: (request: ProjectFileSave) => Promise<ProjectFileInfo | null>;
}
export function parseProjectFileInfo(value: unknown): ProjectFileInfo {
  if (!value || typeof value !== 'object') throw new Error('Invalid file information');
  const v = value as Partial<ProjectFileInfo>;
  if (
    typeof v.name !== 'string' ||
    !v.name ||
    typeof v.path !== 'string' ||
    !v.path ||
    typeof v.digest !== 'string' ||
    !/^[a-f0-9]{64}$/.test(v.digest)
  )
    throw new Error('Invalid file information');
  return { name: v.name, path: v.path, digest: v.digest };
}
export function parseProjectFileChoice(value: unknown): ProjectFileChoice {
  const info = parseProjectFileInfo(value);
  const v = value as Partial<ProjectFileChoice>;
  if (
    typeof v.text !== 'string' ||
    v.text.length > 10_000_000 ||
    typeof v.ticket !== 'string'
  )
    throw new Error('Invalid selected project');
  return {
    ...info,
    text: v.text,
    ticket: v.ticket,
    ...(typeof v.projectId === 'string' ? { projectId: v.projectId } : {}),
  };
}

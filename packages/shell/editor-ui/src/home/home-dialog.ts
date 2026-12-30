import type { SavedProject } from '../projects/project-library-storage';
export type HomeDialog =
  | { kind: 'new'; model?: string }
  | { kind: 'trash' }
  | { kind: 'move'; project: SavedProject };
export type ShowDialog = (dialog: HomeDialog) => void;

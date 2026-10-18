import {
  recoveryBlocked,
  blockRecovery,
  preserveUnreadableRecovery,
  resetRecoveryBlock,
} from './unreadable-recovery';
import { parseProject } from '@house/editor-state';
import type { ProjectFile } from '@house/editor-state';
import { activeProjectId } from './project-library';
let error = '';
export function storageError(): string {
  return error;
}
export function checkpoints(): string[] {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(recoveryKey('house-checkpoints')) ?? '[]',
    );
    return Array.isArray(value)
      ? value.filter((item: unknown): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}
export function writeRecovery(file: ProjectFile, count: number): void {
  if (recoveryBlocked()) return;
  try {
    const text = JSON.stringify(file);
    const prior = localStorage.getItem(recoveryKey('house-project'));
    if (text === prior) return;
    const history = prior ? [prior, ...checkpoints()].slice(0, count) : checkpoints();
    persistRecovery(text, history);
    error = '';
  } catch {
    error = 'Device storage is full or unavailable. Export a project backup.';
  }
}
export function recoveredProject(): ProjectFile | undefined {
  try {
    const text = localStorage.getItem('house-project');
    const file = text ? parseProject(text) : undefined;
    resetRecoveryBlock();
    return file;
  } catch {
    blockRecovery();
    error =
      'Stored project is invalid; its original contents are preserved. Import a known-good backup.';
    return undefined;
  }
}
export function clearRecovery(): void {
  if (!preserveUnreadableRecovery()) return;
  localStorage.removeItem('house-project');
  localStorage.removeItem('house-checkpoints');
  clearScopedRecovery();
}
function recoveryKey(base: string): string {
  const id = activeProjectId();
  return id ? `${base}:${id}` : base;
}
function clearScopedRecovery(): void {
  const keys = Array.from(
    { length: localStorage.length },
    (_, i): string => localStorage.key(i) ?? '',
  );
  for (const key of keys)
    if (key.startsWith('house-project:') || key.startsWith('house-checkpoints:'))
      localStorage.removeItem(key);
}

export function reportStorageError(): void {
  error = 'Device storage unavailable. Export a backup; preferences may not persist.';
}
export function clearStorageError(): void {
  if (!recoveryBlocked()) error = '';
}

function persistRecovery(text: string, history: string[]): void {
  localStorage.setItem(recoveryKey('house-checkpoints'), JSON.stringify(history));
  localStorage.setItem(recoveryKey('house-project'), text);
  localStorage.setItem('house-project', text);
}

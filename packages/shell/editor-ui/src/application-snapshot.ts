import type { EditorStore } from '@house/editor-state';
import { appPreferencesSchema } from '@house/project-model';
import type { AppSnapshot } from '@house/project-model';
import { visibleSettingsSections, visibleSettingsTab } from '@house/settings';
import { appSession } from '@house/editor-react';
import { libraryProjects, activeProjectId } from './projects/project-library';

/** Counts distinct snapshots: the revision only moves when the fingerprint changes. */
export class SnapshotRevision {
  private fingerprint = '';
  private revision = 0;
  advance(fingerprint: string): number {
    if (fingerprint !== this.fingerprint) {
      this.revision += 1;
      this.fingerprint = fingerprint;
    }
    return this.revision;
  }
}
const revisions = new SnapshotRevision();
export function applicationSnapshot(store: EditorStore): AppSnapshot {
  const state = store.getState();
  const data = {
    ...appSession(),
    tab: visibleSettingsTab(appSession().tab, state.preferences.developerMode),
    settingsTabs: visibleSettingsSections(state.preferences.developerMode).map(
      (s) => s.id,
    ),
    activeProjectId: activeProjectId(),
    activeLevel: state.workspace.activeLevel,
    readOnly: state.workspace.readOnly,
    persistent: state.preferences.localRecovery,
    projects: libraryProjects().map((p) => ({
      id: p.id,
      name: p.file.name,
      updatedAt: p.updatedAt,
      ...(p.deletedAt ? { deletedAt: p.deletedAt } : {}),
      elements: p.file.elements.length,
      levels: p.file.building?.levels.length ?? 0,
    })),
  };
  const preferences = appPreferencesSchema.parse(
    Object.fromEntries(
      Object.keys(appPreferencesSchema.shape).map((key) => [
        key,
        state.preferences[key as keyof typeof state.preferences],
      ]),
    ),
  );
  const display = { preferences, theme: state.ui.theme, grid: state.ui.showGrid };
  const next = JSON.stringify({
    ...data,
    ...display,
    modelRevision: state.workspace.revision,
  });
  return { ...data, ...display, revision: revisions.advance(next) };
}

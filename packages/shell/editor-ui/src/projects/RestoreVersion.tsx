import { useState } from 'react';
import type { ReactElement } from 'react';
import { useEditorStore, usePreferences, useWorkspace } from '@house/editor-react';
import { parseProject } from '@house/editor-state';
import { ConfirmAction, NativeSelect } from '@house/ui';
import { loadProject } from './project-transfer';
import { checkpoints } from './recovery-storage';
/** Brings back an earlier version of the open project. The present one is kept as well. */
export function RestoreVersion(): ReactElement {
  const store = useEditorStore();
  const { localRecovery } = usePreferences();
  const { readOnly } = useWorkspace();
  const [chosen, setChosen] = useState(0);
  const [message, setMessage] = useState('');
  const versions = checkpoints();
  function restore(): void {
    try {
      loadProject(store, versions[chosen] ?? '', 'restore');
      setMessage('Earlier version restored');
    } catch {
      setMessage("This version can't be read. Your project was not changed.");
    }
    setChosen(0);
  }
  return (
    <>
      <ConfirmAction
        label="Restore earlier version"
        confirm="Restore version"
        message="This replaces the open project. The version you have now stays in this list."
        disabled={!localRecovery || readOnly || !versions.length}
        accept={restore}
      >
        <VersionChoice versions={versions} chosen={chosen} choose={setChosen} />
      </ConfirmAction>
      {message && <p role="status">{message}</p>}
      {readOnly && <small>Reviewers can't restore versions.</small>}
    </>
  );
}
interface ChoiceProps {
  versions: string[];
  chosen: number;
  choose: (index: number) => void;
}
/** Versions have no time of their own, only their order: each saved change made one. */
function VersionChoice({ versions, chosen, choose }: ChoiceProps): ReactElement {
  return (
    <label className="project-version">
      Version
      <NativeSelect
        value={chosen}
        onChange={(event): void => {
          choose(Number(event.target.value));
        }}
      >
        {versions.map((text, index) => (
          <option key={index} value={index}>
            {versionText(text, index + 1)}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}
/** 1 change ago · Reference villa · 412 elements. */
export function versionText(text: string, changes: number): string {
  const age = `${String(changes)} ${changes === 1 ? 'change' : 'changes'} ago`;
  try {
    const { name, elements } = parseProject(text);
    return `${age} · ${name} · ${String(elements.length)} elements`;
  } catch {
    return `${age} · can't be read`;
  }
}

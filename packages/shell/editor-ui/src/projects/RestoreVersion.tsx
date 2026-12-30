import { useState } from 'react';
import type { ReactElement } from 'react';
import { useEditorStore, usePreferences, useWorkspace } from '@house/editor-react';
import { ConfirmAction, NativeSelect } from '@house/ui';
import { earlierVersions } from './recovery-storage';
import { restoreVersion } from './restore-version';
import { versionName } from './versions';
import type { Version } from './versions';
/** For Settings: goes back to an earlier version of the open project. */
export function RestoreVersion(): ReactElement {
  const store = useEditorStore();
  const { localRecovery } = usePreferences();
  const { readOnly } = useWorkspace();
  const [chosen, setChosen] = useState(0);
  const [message, setMessage] = useState('');
  const versions = earlierVersions();
  const version = versions[chosen];
  return (
    <>
      <ConfirmAction
        label="Restore earlier version"
        confirm="Restore version"
        message="The open project goes back to this version. Undo in Design brings the current one back."
        disabled={!localRecovery || readOnly || !version}
        accept={(): void => {
          if (version) setMessage(restoreVersion(store, version).message);
          setChosen(0);
        }}
      >
        <VersionChoice versions={versions} chosen={chosen} choose={setChosen} />
      </ConfirmAction>
      {message && <p role="status">{message}</p>}
      {readOnly && <small>Reviewers can't restore versions.</small>}
    </>
  );
}
interface ChoiceProps {
  versions: Version[];
  chosen: number;
  choose: (index: number) => void;
}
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
        {versions.map((version, index) => (
          <option key={index} value={index}>
            {versionName(version)}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}

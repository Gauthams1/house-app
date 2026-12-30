import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useEditorDispatch, useWorkspace } from '@house/editor-react';
import { historyStepChosen, historySteps } from '@house/editor-state';
import type { HistoryStep } from '@house/editor-state';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
} from '@house/ui';
import { earlierVersions } from '../projects/recovery-storage';
import { versionName } from '../projects/versions';
import type { Version } from '../projects/versions';
import { RestoreVersion } from './RestoreVersion';
interface Props {
  open: boolean;
  show: (open: boolean) => void;
}
/** Every step since the project was opened, by name, and earlier versions of the project. */
export function HistoryButton({ open, show }: Props): ReactElement {
  const [version, setVersion] = useState<Version | null>(null);
  return (
    <>
      <DropdownMenu open={open} onOpenChange={show}>
        <DropdownMenuTrigger render={<IconButton icon="history" label="History" />} />
        <DropdownMenuContent align="end" className="history-menu">
          <Steps />
          <DropdownMenuSeparator />
          <Versions choose={setVersion} />
        </DropdownMenuContent>
      </DropdownMenu>
      {version && (
        <RestoreVersion
          version={version}
          close={(): void => {
            setVersion(null);
          }}
        />
      )}
    </>
  );
}
/** The names are worked out here, so only while the list is on screen. */
function Steps(): ReactElement {
  const workspace = useWorkspace();
  const steps = useMemo(() => historySteps(workspace), [workspace]);
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>
        <b>History</b>
      </DropdownMenuLabel>
      {steps.map((step) => (
        <Step key={step.at} step={step} />
      ))}
      {steps.length === 0 && <p>Nothing changed yet</p>}
      <p>Up to {workspace.maxHistory} steps are kept.</p>
    </DropdownMenuGroup>
  );
}
const place = { undone: 'Undone', now: 'Now', earlier: '' };
function Step({ step: { at, name, when } }: { step: HistoryStep }): ReactElement {
  const dispatch = useEditorDispatch();
  const row = useRef<HTMLDivElement>(null);
  const now = when === 'now';
  // The list opens at the current step, however many came after it.
  useEffect(() => {
    if (now) row.current?.scrollIntoView({ block: 'nearest' });
  }, [now]);
  return (
    <DropdownMenuItem
      ref={row}
      closeOnClick={false}
      aria-current={now ? 'step' : undefined}
      data-when={when}
      onClick={(): void => {
        dispatch(historyStepChosen(at));
      }}
    >
      <span>{name}</span>
      {place[when] && <small>{place[when]}</small>}
    </DropdownMenuItem>
  );
}
function Versions({ choose }: { choose: (version: Version) => void }): ReactElement {
  const versions = earlierVersions();
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>
        <b>Earlier versions</b>
      </DropdownMenuLabel>
      {versions.map((version, i) => (
        <DropdownMenuItem
          key={i}
          onClick={(): void => {
            choose(version);
          }}
        >
          <span>{versionName(version)}</span>
          <small>Restore</small>
        </DropdownMenuItem>
      ))}
      {versions.length === 0 && <p>None kept on this device</p>}
    </DropdownMenuGroup>
  );
}

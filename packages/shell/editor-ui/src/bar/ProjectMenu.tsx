import { useState } from 'react';
import type { ReactElement } from 'react';
import { preferencesChanged } from '@house/editor-state';
import {
  notify,
  useEditorDispatch,
  useEditorStore,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Icon,
  RenameDialog,
} from '@house/ui';
import type { IconName } from '@house/ui';
import { chooseImport } from '../files/import-file';
import { useNativeFiles } from '../files/useNativeFiles';
import type { Saving } from '../files/useSaving';
interface Props {
  saving: Saving;
  /** Shows the earlier versions. */
  restore: () => void;
}
/** The project's name is the heading of the page, and opens what can be done with it. */
export function ProjectMenu({ saving, restore }: Props): ReactElement {
  const preferences = usePreferences();
  const { projectName } = preferences;
  const dispatch = useEditorDispatch();
  const [renaming, setRenaming] = useState(false);
  const rename = (name: string): void => {
    dispatch(preferencesChanged({ ...preferences, projectName: name }));
  };
  return (
    <h1 className="project-name">
      <DropdownMenu>
        <DropdownMenuTrigger title={projectName}>
          <span>{projectName}</span>
          <Icon name="chevron-down" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="project-menu">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <b>{projectName}</b>
              <span>{saving.place}</span>
              <StateText saving={saving} />
            </DropdownMenuLabel>
            <Items
              saving={saving}
              restore={restore}
              rename={(): void => {
                setRenaming(true);
              }}
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {renaming && (
        <RenameDialog
          title="Rename project"
          label="Project name"
          name={projectName}
          maxLength={80}
          rename={rename}
          close={(): void => {
            setRenaming(false);
          }}
        />
      )}
    </h1>
  );
}
function StateText({ saving: { state, failure } }: { saving: Saving }): ReactElement {
  const { readOnly } = useWorkspace();
  if (readOnly) return <span>View only</span>;
  if (failure) return <span>Saving failed</span>;
  const words = { saved: 'Saved', saving: 'Saving…', unsaved: 'Unsaved changes' };
  return <span>{words[state]}</span>;
}
interface ItemProps {
  icon: IconName;
  label: string;
  act: () => void;
  keys?: string;
  /** Changes the project, which reviewers can't. */
  changes?: boolean;
  disabled?: boolean;
}
function Item(props: ItemProps): ReactElement {
  const { readOnly } = useWorkspace();
  const { icon, label, act, keys, changes = false, disabled = false } = props;
  return (
    <DropdownMenuItem disabled={disabled || (changes && readOnly)} onClick={act}>
      <Icon name={icon} />
      {label}
      {keys && <kbd>{keys}</kbd>}
    </DropdownMenuItem>
  );
}
function Items(props: Props & { rename: () => void }): ReactElement {
  const { saving, rename, restore } = props;
  return (
    <>
      <Item icon="rename" label="Rename…" act={rename} changes />
      <DropdownMenuSeparator />
      {window.houseDesktop?.files ? <FileItems /> : <DeviceItems saving={saving} />}
      <Item icon="export" label="Save a copy…" act={saving.saveCopy} />
      <Item icon="history" label="Restore earlier version…" act={restore} changes />
    </>
  );
}
function FileItems(): ReactElement {
  const { busy, run } = useNativeFiles();
  const act = (action: Parameters<typeof run>[0]) => (): void => {
    void run(action);
  };
  return (
    <>
      <Item
        icon="open"
        label="Open project…"
        keys="⌘O"
        act={act('open')}
        disabled={busy}
      />
      <Item
        icon="save"
        label="Save"
        keys="⌘S"
        act={act('save')}
        disabled={busy}
        changes
      />
      <Item
        icon="save-as"
        label="Save as…"
        keys="⇧⌘S"
        act={act('saveAs')}
        disabled={busy}
      />
      <DropdownMenuSeparator />
      <Item icon="import" label="Import project…" act={act('import')} disabled={busy} />
    </>
  );
}
/** In a browser there are no files to save to: the project stays on this device. */
function DeviceItems({ saving }: { saving: Saving }): ReactElement {
  const store = useEditorStore();
  const preferences = usePreferences();
  const { autosave } = preferences;
  const switchAutosave = (): void => {
    store.dispatch(preferencesChanged({ ...preferences, autosave: !autosave }));
    notify(
      autosave
        ? 'Autosave is off. Save when you want to keep your changes.'
        : 'Autosave is on.',
    );
  };
  return (
    <>
      <Item
        icon="save"
        label="Save on this device"
        keys="⌘S"
        act={saving.save}
        disabled={!saving.keeps}
        changes
      />
      <Item
        icon={autosave ? 'check' : 'close'}
        label={autosave ? 'Autosave on' : 'Autosave off'}
        act={switchAutosave}
        disabled={!saving.keeps}
        changes
      />
      <DropdownMenuSeparator />
      <Item
        icon="import"
        label="Import project…"
        act={(): void => {
          chooseImport(store);
        }}
      />
    </>
  );
}

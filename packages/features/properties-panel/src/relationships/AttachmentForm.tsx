import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { BuildingCommand } from '@house/project-model';
import { Button, Checkbox, ChoiceGroup, PickList } from '@house/ui';
import type { PickOption } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { LocalFields } from './LocalFields';
import { useAttachmentForm } from './useAttachmentForm';
import type { Attachment } from './useAttachmentForm';
interface Props {
  stage: (command: BuildingCommand) => void;
  /** Something in the form changed, so an earlier preview no longer holds. */
  edited: () => void;
}
const hostOption = ({ id, name }: Element): PickOption => ({
  value: id,
  label: name,
  ...(id.length < 8 ? { note: id } : {}),
});
/** Attaches an element to another one, so that it moves and turns with it. */
export function AttachmentForm({ stage, edited }: Props): ReactElement {
  const { form, hosts, onTop, change, command } = useAttachmentForm(edited);
  return (
    <>
      <PickList
        label="Attach to"
        value={form.hostId}
        options={hosts.map(hostOption)}
        find="Find an element"
        placeholder="Choose an element"
        change={(hostId): void => {
          change({ hostId });
        }}
      />
      {onTop && <Frame value={form.frame} change={change} />}
      <label className="sel-check">
        <Checkbox
          checked={form.keep}
          onCheckedChange={(keep): void => {
            change({ keep });
          }}
        />
        Keep it where it is now
      </label>
      {!form.keep && (
        <LocalFields
          local={form.local}
          change={(local): void => {
            change({ local });
          }}
        />
      )}
      <Previews command={command} stage={stage} />
    </>
  );
}
function Previews({
  command,
  stage,
}: Pick<Props, 'stage'> & { command: BuildingCommand }): ReactElement {
  const { element } = useSelected();
  const ready = 'hostId' in command && Boolean(command.hostId);
  return (
    <div className="sel-actions">
      <Button
        variant="outline"
        disabled={!ready}
        onClick={(): void => {
          stage(command);
        }}
      >
        Preview
      </Button>
      {element.attachment && (
        <Button
          variant="outline"
          onClick={(): void => {
            stage({ type: 'detach', id: element.id });
          }}
        >
          Detach
        </Button>
      )}
    </div>
  );
}
interface FrameProps {
  value: Attachment['frame'];
  change: (next: Pick<Attachment, 'frame'>) => void;
}
function Frame({ value, change }: FrameProps): ReactElement {
  return (
    <div className="sel-choice">
      <span aria-hidden="true">Height measured from</span>
      <ChoiceGroup<Attachment['frame']>
        label="Height measured from"
        value={value}
        options={[
          { id: 'origin', label: 'Its base' },
          { id: 'top', label: 'Its top' },
        ]}
        change={(frame): void => {
          change({ frame });
        }}
      />
    </div>
  );
}

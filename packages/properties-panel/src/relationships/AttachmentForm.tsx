import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { BuildingCommand, ModelElement } from '@house/project-model';
import { AttachmentFields } from './AttachmentFields';
import { commandFromForm } from './preview';
interface Props {
  element: ModelElement;
  elements: ModelElement[];
  readOnly: boolean;
  stage: (command: BuildingCommand) => void;
  edited: () => void;
}
export function AttachmentForm({
  element,
  elements,
  readOnly,
  stage,
  edited,
}: Props): ReactElement {
  return (
    <form
      onChange={edited}
      onSubmit={(event): void => {
        event.preventDefault();
        stage(commandFromForm(event.currentTarget, element.id));
      }}
    >
      <fieldset disabled={readOnly}>
        <legend>Attachment placement</legend>
        <AttachmentFields element={element} elements={elements} />
        <p>
          <small>
            Origin/top frames control placement. They do not verify physical fit or
            structural support.
          </small>
        </p>
        <Button type="submit">Preview attachment</Button>
        {element.attachment && (
          <Button
            type="button"
            onClick={(): void => {
              stage({ type: 'detach', id: element.id });
            }}
          >
            Detach · keep world
          </Button>
        )}
      </fieldset>
    </form>
  );
}

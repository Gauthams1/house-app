import { useState } from 'react';
import type { Element } from '@house/editor-state';
import type { BuildingCommand } from '@house/project-model';
import { useSelected } from '../edit/SelectedElement';
import { hasTop, possibleHosts } from './command-preview';
export type Attachment = NonNullable<Element['attachment']>;
interface Form extends Pick<Attachment, 'hostId' | 'frame' | 'local'> {
  /** The element stays where it is; its place is measured, not entered. */
  keep: boolean;
}
interface AttachmentForm {
  form: Form;
  hosts: Element[];
  /** The host has a height, so things can stand on it. */
  onTop: boolean;
  change: (next: Partial<Form>) => void;
  command: BuildingCommand;
}
/** What a person enters to attach the selected element to another one. */
export function useAttachmentForm(edited: () => void): AttachmentForm {
  const { element, elements } = useSelected();
  const { attachment } = element;
  const [form, setForm] = useState<Form>({
    ...(attachment ?? {
      hostId: '',
      frame: 'origin',
      local: { x: 0, y: 0, z: 0, rotation: 0 },
    }),
    keep: !attachment,
  });
  const hosts = possibleHosts(element, elements);
  const onTop = hasTop(hosts.find((host) => host.id === form.hostId));
  return {
    form,
    hosts,
    onTop,
    change: (next): void => {
      setForm({ ...form, ...next });
      edited();
    },
    command: {
      type: 'attach',
      id: element.id,
      hostId: form.hostId,
      frame: onTop ? form.frame : 'origin',
      ...(form.keep ? {} : { local: form.local }),
    },
  };
}

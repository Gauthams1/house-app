import type { ReactElement } from 'react';
import { elementIcon } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { useShowElement } from '@house/editor-react';
import { Icon } from '@house/ui';
import type { IconName } from '@house/ui';
import { focusHeading } from '../panel/focus-heading';

interface RowProps {
  icon: IconName;
  text: string;
  note?: string;
  open: () => void;
}
export function LinkRow({ icon, text, note, open }: RowProps): ReactElement {
  return (
    <button type="button" className="sel-link" onClick={open}>
      <Icon name={icon} />
      <span className="sel-link-text">{text}</span>
      {note && <span className="sel-link-note">{note}</span>}
    </button>
  );
}
interface Props {
  element: Element;
  /** Said instead of the element's name. */
  text?: string;
  note?: string;
}
/** Leads to another element: selects it and puts the focus on its name. */
export function ElementLink({ element, text, note }: Props): ReactElement {
  const show = useShowElement();
  return (
    <LinkRow
      icon={elementIcon(element)}
      text={text ?? element.name}
      {...(note ? { note } : {})}
      open={(): void => {
        show(element.id, element.levelId ?? 'G');
        focusHeading();
      }}
    />
  );
}

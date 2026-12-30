import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Button, Textarea } from '@house/ui';
import { Code } from '../layout/Result';
interface Props {
  label: string;
  text: string;
  /** What is really copied, when a secret in the text is hidden. */
  copy?: string;
  /** Name of the button, when Copy says too little. */
  action?: string;
  /** More buttons beside it. */
  children?: ReactNode;
}
/** Text to paste somewhere else. Home never runs it. */
export function CopyBlock({
  label,
  text,
  copy = text,
  action = 'Copy',
  children,
}: Props): ReactElement {
  const { message, selected, write, select } = useCopy(copy);
  return (
    <div className="connection-code">
      <h3>{label}</h3>
      {selected ? (
        <Textarea
          ref={selectAll}
          aria-label={label}
          readOnly
          value={copy}
          onFocus={(event): void => {
            event.target.select();
          }}
        />
      ) : (
        <Code label={label}>{text}</Code>
      )}
      <div className="settings-line">
        <Button type="button" onClick={(): void => void write()}>
          {action}
        </Button>
        <Button type="button" variant="ghost" aria-pressed={selected} onClick={select}>
          Select text
        </Button>
        {children}
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
interface Copy {
  message: string;
  /** Shows the text as a field with everything in it selected. */
  selected: boolean;
  select: () => void;
  write: () => Promise<void>;
}
function useCopy(text: string): Copy {
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(false);
  return {
    message,
    selected,
    select: (): void => {
      setSelected(!selected);
    },
    write: async (): Promise<void> => {
      try {
        await navigator.clipboard.writeText(text);
        setMessage('Copied. Paste it yourself; Home does not run it.');
      } catch {
        setSelected(true);
        setMessage('The clipboard is not available. Copy the selected text.');
      }
    },
  };
}
function selectAll(node: HTMLTextAreaElement | null): void {
  node?.focus();
  node?.select();
}

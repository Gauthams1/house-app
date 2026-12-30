import { useEffect, useId, useRef, useState } from 'react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import type { McpClient } from '@house/desktop-bridge';
import { Icon } from '@house/ui';
import { AssistantStep } from './AssistantStep';
import { EditsStep } from './EditsStep';
import { RequestStep } from './RequestStep';
import { ProjectStep, ServerStep, TestStep } from './ServerSteps';
import { stepTitles } from './useAccess';
import type { Access } from './useAccess';
interface Props {
  access: Access;
  /** The open step, counted from 1. */
  open: number;
  choose: (step: number) => void;
  done: boolean[];
}
/** From nothing to an assistant that edits the model, one open step at a time. */
export function SetupSteps({ access, open, choose, done }: Props): ReactElement {
  const [client, setClient] = useState<McpClient>('Claude Code');
  const list = useRef<HTMLOListElement>(null);
  useFocusKept(list, open);
  const contents = [
    <ProjectStep key="1" />,
    <ServerStep key="2" access={access} />,
    <AssistantStep key="3" access={access} client={client} choose={setClient} />,
    <TestStep key="4" access={access} />,
    <EditsStep key="5" access={access} />,
    <RequestStep key="6" />,
  ];
  return (
    <ol className="connection-steps" ref={list}>
      {stepTitles.map((title, index) => (
        <Step
          key={title}
          number={index + 1}
          title={title}
          done={Boolean(done[index])}
          open={open === index + 1}
          choose={choose}
        >
          {contents[index]}
        </Step>
      ))}
    </ol>
  );
}
/** A step can close under the button that was pressed in it: the next one takes over. */
function useFocusKept(list: RefObject<HTMLOListElement | null>, open: number): void {
  const inside = useRef(false);
  useEffect(() => {
    const note = (): void => {
      inside.current = Boolean(list.current?.contains(document.activeElement));
    };
    document.addEventListener('focusin', note);
    return (): void => {
      document.removeEventListener('focusin', note);
    };
  }, [list]);
  useEffect((): void => {
    if (!inside.current || document.activeElement !== document.body) return;
    list.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
  }, [list, open]);
}
interface StepProps {
  number: number;
  title: string;
  done: boolean;
  open: boolean;
  choose: (step: number) => void;
  children: ReactNode;
}
function Step({ number, title, done, open, choose, children }: StepProps): ReactElement {
  const id = useId();
  const mark = done ? 'check' : 'chevron-down';
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={(): void => {
          choose(open ? 0 : number);
        }}
      >
        <span>0{number}</span>
        <b>{title}</b>
        {done && <span className="sr-only">Done</span>}
        <Icon name={open ? 'chevron-up' : mark} />
      </button>
      {open && <div id={id}>{children}</div>}
    </li>
  );
}

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import {
  dismissNotice,
  useEditorDispatch,
  useNotice,
  useWorkspace,
} from '@house/editor-react';
import type { Notice } from '@house/editor-react';
import { editUndone } from '@house/editor-state';
import { focusCanvas } from '@house/panel-system';
import { Button } from '@house/ui';
/** How long a sentence stays, in milliseconds. */
const STAYS = 6000;
/** What was just done. The line is always there, so that it is read out when it changes. */
export function NoticeLine(): ReactElement {
  const notice = useNotice();
  const [held, hold] = useState<Notice | null>(null);
  useEffect(() => {
    if (!notice || held === notice) return;
    const timer = setTimeout(dismissNotice, STAYS);
    return (): void => {
      clearTimeout(timer);
    };
  }, [notice, held]);
  return (
    <div
      className="drawing-notice"
      role="status"
      data-shown={notice !== null}
      onPointerEnter={(): void => {
        hold(notice);
      }}
      onPointerLeave={(): void => {
        hold(null);
      }}
      onFocus={(): void => {
        hold(notice);
      }}
      onBlur={(): void => {
        hold(null);
      }}
    >
      {notice?.text}
      {notice?.undo && <UndoLast key={notice.text} notice={notice} />}
    </div>
  );
}
/** Offered only while nothing else has changed: Undo takes the last step back. */
function UndoLast({ notice }: { notice: Notice }): ReactElement | null {
  const { past } = useWorkspace();
  const dispatch = useEditorDispatch();
  const [then, setThen] = useState({ notice, past });
  if (then.notice !== notice) setThen({ notice, past });
  if (then.past !== past) return null;
  return (
    <Button
      onClick={(): void => {
        dispatch(editUndone());
        dismissNotice();
        focusCanvas();
      }}
    >
      Undo
    </Button>
  );
}

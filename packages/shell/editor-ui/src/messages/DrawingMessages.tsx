import { useCallback, useEffect, useState } from 'react';
import type { ReactElement, RefCallback } from 'react';
import { changeAppSession, notify, useWorkspace } from '@house/editor-react';
import { focusCanvas, usePanelController } from '@house/panel-system';
import { Button, IconButton } from '@house/ui';
import { useSaving } from '../files/useSaving';
import type { SavingFailure } from '../files/saving';
import type { Saving } from '../files/useSaving';
import { NoticeLine } from './NoticeLine';
import './messages.css';
/** Lies over the drawing: what needs an answer at the top, what was just done at the bottom. */
export function DrawingMessages(): ReactElement {
  const saving = useSaving();
  const { readOnly } = useWorkspace();
  const { message } = usePanelController();
  useEffect(() => {
    if (message) notify(message);
  }, [message]);
  return (
    <div className="drawing-messages">
      {!readOnly && saving.failure && (
        <SavingFailed saving={saving} failure={saving.failure} />
      )}
      {readOnly && <ViewOnly />}
      <NoticeLine />
    </div>
  );
}
interface FailedProps {
  saving: Saving;
  failure: SavingFailure;
}
function SavingFailed({ saving, failure }: FailedProps): ReactElement {
  return (
    <div className="drawing-alert" role="alert" data-bad="true" ref={useFocusAfter()}>
      <p>
        <b>{failure.title}</b> {failure.text}
      </p>
      <div className="alert-actions">
        <Button variant="default" onClick={saving.save}>
          {failure.retry}
        </Button>
        <Button onClick={saving.saveCopy}>Save a copy…</Button>
      </div>
    </div>
  );
}
/** Once for every project that a Reviewer opens. The bar goes on saying it. */
function ViewOnly(): ReactElement | null {
  const [closed, setClosed] = useState(false);
  const part = useFocusAfter();
  if (closed) return null;
  return (
    <div className="drawing-alert" role="alert" ref={part}>
      <p>
        <b>View only.</b> Your role is Reviewer. Reviewers can&apos;t change the model.
      </p>
      <div className="alert-actions">
        <Button
          onClick={(): void => {
            changeAppSession({ page: 'settings', tab: 'collaboration' });
          }}
        >
          Change role
        </Button>
        <IconButton
          icon="close"
          label="Close"
          onClick={(): void => {
            setClosed(true);
          }}
        />
      </div>
    </div>
  );
}
/** When a message goes away with the focus in it, the focus goes on in the drawing. */
function useFocusAfter(): RefCallback<HTMLElement> {
  return useCallback((element: HTMLElement | null) => {
    return (): void => {
      if (element?.contains(document.activeElement)) focusCanvas();
    };
  }, []);
}

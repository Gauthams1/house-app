import { Textarea, Button } from '@house/ui';
import { ReviewNoteList } from './ReviewNoteList';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { preferencesChanged } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { useEditorDispatch } from '@house/editor-react';
export function ReviewNotes(): ReactElement {
  const p = usePreferences();
  const dispatch = useEditorDispatch();
  const [text, setText] = useState('');
  return (
    <div>
      <h2>Local review notes</h2>
      <label>
        Review note
        <Textarea
          value={text}
          maxLength={1000}
          onChange={(event): void => {
            setText(event.target.value);
          }}
        />
      </label>
      <Button
        type="button"
        disabled={!text.trim() || p.reviews.length >= 200}
        onClick={(): void => {
          dispatch(
            preferencesChanged({
              ...p,
              reviews: [...p.reviews, { text: text.trim(), resolved: false }],
            }),
          );
          setText('');
        }}
      >
        Add review note
      </Button>
      <ReviewNoteList />
    </div>
  );
}

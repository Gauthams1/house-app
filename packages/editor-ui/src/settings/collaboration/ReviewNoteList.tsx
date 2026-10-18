import { Checkbox } from '@house/ui';
import type { ReactElement } from 'react';
import { preferencesChanged } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { useEditorDispatch } from '@house/editor-react';
export function ReviewNoteList(): ReactElement {
  const p = usePreferences();
  const dispatch = useEditorDispatch();
  return (
    <>
      {p.reviews.map((note, index): ReactElement => (
        <label key={`${String(index)}-${note.text}`}>
          <Checkbox
            checked={note.resolved}
            onCheckedChange={(event): void => {
              dispatch(
                preferencesChanged({
                  ...p,
                  reviews: p.reviews.map((item, i): typeof item =>
                    i === index ? { ...item, resolved: event } : item,
                  ),
                }),
              );
            }}
          />
          {note.text}
        </label>
      ))}
    </>
  );
}

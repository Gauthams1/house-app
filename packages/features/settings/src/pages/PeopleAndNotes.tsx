import type { ReactElement } from 'react';
import { Button, Checkbox, IconButton } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { useListChange } from '../fields/usePreferenceChange';
import { Hint } from '../layout/Section';
import { preferenceOption } from '../registry/preference-option';
/** People you added. Working as one of them takes their name and role on this device. */
export function TeamMembers(): ReactElement {
  const { members, author } = usePreferences();
  const change = useListChange();
  if (!members.length) return <Hint>No reviewers yet. Add a reviewer by name.</Hint>;
  return (
    <ul className="settings-people">
      {members.map(({ name, role }) => (
        <li key={name}>
          <span>
            {name}
            <small>{preferenceOption('role', role)}</small>
          </span>
          {author === name ? (
            <small>You work as {name}</small>
          ) : (
            <Button
              type="button"
              aria-label={`Work as ${name}`}
              onClick={(): void => {
                change({ author: name, role });
              }}
            >
              Work as
            </Button>
          )}
          <IconButton
            icon="close"
            label={`Remove ${name}`}
            onClick={(): void => {
              change({ members: members.filter((member) => member.name !== name) });
            }}
          />
        </li>
      ))}
    </ul>
  );
}
/** Notes on the design. A tick marks one as settled. */
export function ReviewNotes(): ReactElement {
  const { reviews } = usePreferences();
  const change = useListChange();
  if (!reviews.length) return <Hint>No review notes yet.</Hint>;
  return (
    <ul className="settings-notes">
      {reviews.map((note, index) => (
        <li key={`${String(index)}-${note.text}`}>
          <label className="settings-check">
            <Checkbox
              checked={note.resolved}
              onCheckedChange={(resolved): void => {
                change({
                  reviews: reviews.map((item, i) =>
                    i === index ? { ...item, resolved } : item,
                  ),
                });
              }}
            />
            {note.text}
          </label>
        </li>
      ))}
    </ul>
  );
}

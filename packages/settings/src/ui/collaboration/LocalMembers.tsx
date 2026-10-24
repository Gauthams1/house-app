import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { preferencesChanged } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { useEditorDispatch } from '@house/editor-react';
export function LocalMembers(): ReactElement {
  const p = usePreferences();
  const dispatch = useEditorDispatch();
  return (
    <>
      {p.members.map((member, index): ReactElement => (
        <div key={member.name}>
          <strong>{member.name}</strong> · {member.role}
          <Button
            type="button"
            onClick={(): void => {
              dispatch(
                preferencesChanged({ ...p, author: member.name, role: member.role }),
              );
            }}
          >
            Work as {member.name}
          </Button>
          <Button
            type="button"
            onClick={(): void => {
              dispatch(
                preferencesChanged({
                  ...p,
                  members: p.members.filter((_, i): boolean => i !== index),
                }),
              );
            }}
          >
            Remove {member.name}
          </Button>
        </div>
      ))}
    </>
  );
}

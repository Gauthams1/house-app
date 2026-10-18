import { Input, Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { preferencesChanged } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { useEditorDispatch } from '@house/editor-react';
import { LocalMembers } from './LocalMembers';
import { ReviewNotes } from './ReviewNotes';
export function CollaborationPanel(): ReactElement {
  const p = usePreferences();
  const dispatch = useEditorDispatch();
  const [name, setName] = useState('');
  function add(): void {
    if (
      !name.trim() ||
      p.members.length >= 50 ||
      p.members.some((member): boolean => member.name === name.trim())
    )
      return;
    dispatch(
      preferencesChanged({
        ...p,
        members: [...p.members, { name: name.trim(), role: 'reviewer' }],
      }),
    );
    setName('');
  }
  return (
    <div className="settings-control">
      <p>
        Offline office roster. This does not send invitations or share files. Reviewer
        role blocks model-changing commands.
      </p>
      <label>
        Member name
        <Input
          value={name}
          onChange={(event): void => {
            setName(event.target.value);
          }}
          maxLength={80}
        />
      </label>
      <Button
        type="button"
        disabled={!name.trim() || p.members.length >= 50}
        onClick={add}
      >
        Add local reviewer
      </Button>
      <LocalMembers />
      <ReviewNotes />
    </div>
  );
}

import { useState } from 'react';
import type { ReactElement, ReactNode, SyntheticEvent } from 'react';
import { Button, Input, Textarea } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { useListChange } from '../fields/usePreferenceChange';
import { Page } from '../layout/Page';
import { Facts, Plate, PlateSection, Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { preferenceOption } from '../registry/preference-option';
import { ReviewNotes, TeamMembers } from './PeopleAndNotes';
export function CollaborationPage(): ReactElement {
  const { projectName, role } = usePreferences();
  const access = preferenceOption('role', role);
  return (
    <Page
      id="collaboration"
      result={
        <Result title={projectName} note={access}>
          <Plate>
            <PlateSection title="Team">
              <Facts facts={[['You', access]]} />
              <TeamMembers />
            </PlateSection>
            <PlateSection title="Review notes">
              <ReviewNotes />
            </PlateSection>
          </Plate>
        </Result>
      }
    >
      <Section title="Your role">
        <Preference name="role" />
        <Hint>Reviewers can't change the model.</Hint>
      </Section>
      <Section title="Team">
        <AddReviewer />
        <Hint>Adding someone sends no invitation and shares no files.</Hint>
      </Section>
      <Section title="Review notes">
        <AddNote />
        <Hint>Roles and notes stay on this device.</Hint>
      </Section>
    </Page>
  );
}
function AddReviewer(): ReactElement {
  const { members } = usePreferences();
  const change = useListChange();
  const known = (name: string): boolean => members.some((member) => member.name === name);
  return (
    <AddForm
      label="Name"
      action="Add reviewer"
      refuse={(name): string => {
        if (known(name)) return `${name} is in your team already.`;
        return members.length < 50 ? '' : 'A team has up to 50 people.';
      }}
      add={(name): void => {
        change({ members: [...members, { name, role: 'reviewer' }] });
      }}
    >
      {(field) => <Input {...field} maxLength={80} />}
    </AddForm>
  );
}
function AddNote(): ReactElement {
  const { reviews } = usePreferences();
  const change = useListChange();
  return (
    <AddForm
      label="Review note"
      action="Add note"
      refuse={(): string => (reviews.length < 200 ? '' : 'Home keeps up to 200 notes.')}
      add={(text): void => {
        change({ reviews: [...reviews, { text, resolved: false }] });
      }}
    >
      {(field) => <Textarea {...field} maxLength={1000} />}
    </AddForm>
  );
}
interface FieldProps {
  value: string;
  onChange: (event: { target: { value: string } }) => void;
}
interface AddFormProps {
  label: string;
  action: string;
  refuse: (text: string) => string;
  add: (text: string) => void;
  children: (field: FieldProps) => ReactNode;
}
/** One field and the button that adds what you wrote. */
function AddForm({ label, action, refuse, add, children }: AddFormProps): ReactElement {
  const [text, setText] = useState('');
  const written = text.trim();
  const reason = written && refuse(written);
  function submit(event: SyntheticEvent): void {
    event.preventDefault();
    if (!written || reason) return;
    add(written);
    setText('');
  }
  return (
    <form className="settings-add" onSubmit={submit}>
      <label className="settings-field">
        {label}
        {children({
          value: text,
          onChange: (event): void => {
            setText(event.target.value);
          },
        })}
      </label>
      {reason && (
        <p className="settings-error" role="alert">
          {reason}
        </p>
      )}
      <Button type="submit" disabled={!written || Boolean(reason)}>
        {action}
      </Button>
    </form>
  );
}

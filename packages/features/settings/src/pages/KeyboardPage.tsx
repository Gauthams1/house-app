import { useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { NativeSelect } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { usePreferenceChange } from '../fields/usePreferenceChange';
import { Page } from '../layout/Page';
import { Plate, PlateSection, Result } from '../layout/Result';
import { Hint, Section } from '../layout/Section';
import { preferenceField } from '../registry/preference-fields';
import { preferenceOption } from '../registry/preference-option';
import { commandAction, gestureGroups, waysOf } from '../registry/shortcuts';
import type { ShortcutKeys } from '../registry/shortcuts';
const choices = ['undoKey', 'redoKey', 'assetKey'] as const;
export function KeyboardPage(): ReactElement {
  const preferences = usePreferences();
  const [refused, setRefused] = useState('');
  return (
    <Page id="keyboard" result={<AllShortcuts keys={preferences} refused={refused} />}>
      <Section title="Editing">
        <div className="shortcut-choices">
          {choices.map((name) => (
            <KeyChoice key={name} name={name} keys={preferences} refuse={setRefused} />
          ))}
        </div>
        <p className="settings-error" role="alert">
          {refused && refusal(refused, preferences)}
        </p>
        <Hint>⌘ on Mac, Ctrl elsewhere; off while you type.</Hint>
      </Section>
    </Page>
  );
}
/** The whole list. The action that keeps a refused key to itself is marked in it. */
function AllShortcuts({
  keys,
  refused,
}: {
  keys: ShortcutKeys;
  refused: string;
}): ReactElement {
  const taken = refused && commandAction(refused, keys);
  return (
    <Result title="Keyboard shortcuts" note="⌘ on Mac · Ctrl elsewhere">
      <Plate>
        {gestureGroups(keys).map(({ title, gestures }) => (
          <PlateSection key={title} title={title}>
            <ul className="shortcut-list">
              {gestures.map(([what, how]) => (
                <li key={what} data-clash={what === taken || undefined}>
                  <span>{what}</span>
                  <KeyCaps how={how} />
                </li>
              ))}
            </ul>
          </PlateSection>
        ))}
      </Plate>
    </Result>
  );
}
function KeyCaps({ how }: { how: string }): ReactElement {
  return (
    <span className="key-caps">
      {waysOf(how).map((way) => (
        <kbd key={way}>{way}</kbd>
      ))}
    </span>
  );
}
interface ChoiceProps {
  name: (typeof choices)[number];
  keys: ShortcutKeys;
  /** Takes a pressed key that cannot be used, or nothing. */
  refuse: (key: string) => void;
}
function KeyChoice({ name, keys, refuse }: ChoiceProps): ReactElement {
  const save = usePreferenceChange();
  const { label, options = [] } = preferenceField(name);
  function pressed(event: KeyboardEvent<HTMLSelectElement>): void {
    if (event.key.length > 1 || event.metaKey || event.ctrlKey) return;
    refuse(options.includes(event.key) ? '' : event.key);
  }
  return (
    <label>
      <span>{label}</span>
      <span>⌘/Ctrl +</span>
      <NativeSelect
        aria-label={`${label}: ⌘/Ctrl +`}
        value={keys[name]}
        onKeyDown={pressed}
        onChange={(event): void => {
          refuse('');
          save(name, event.target.value);
        }}
      >
        {options.map((key) => (
          <option key={key} value={key}>
            {preferenceOption(name, key)}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}
function refusal(key: string, keys: ShortcutKeys): string {
  const action = commandAction(key, keys);
  return action
    ? `⌘ ${key.toUpperCase()} is already used for ${action}.`
    : 'Choose one of the keys in the list.';
}

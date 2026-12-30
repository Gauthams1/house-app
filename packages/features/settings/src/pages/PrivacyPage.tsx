import { useState } from 'react';
import type { ReactElement } from 'react';
import { preferencesChanged, resetWorkspacePreferences } from '@house/editor-state';
import { changeAppSession, useEditorDispatch, usePreferences } from '@house/editor-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  Button,
  ConfirmAction,
} from '@house/ui';
import { Preference } from '../fields/Preference';
import { usePreferenceChange } from '../fields/usePreferenceChange';
import { Page } from '../layout/Page';
import { Hint, Section } from '../layout/Section';
import { notice } from '../services/notice';
import { useSettingsServices } from '../services/SettingsServices';
import { StoredData } from './StoredData';
export function PrivacyPage(): ReactElement {
  const services = useSettingsServices();
  const [, setCleared] = useState(0);
  const stored = services.storedVersions();
  return (
    <Page id="privacy" result={<StoredData {...stored} />}>
      <Section title="Data on this device">
        <KeepVersions />
        <Hint>
          Turning this off deletes saved earlier versions, so save a copy first.
        </Hint>
        <Hint>No usage data or projects are sent to a server.</Hint>
        <div className="settings-line">
          {services.control('save-copy')}
          <ConfirmAction
            label="Delete earlier versions"
            message="This deletes the earlier versions of all projects on this device. The projects themselves stay as they are now."
            destructive
            disabled={!stored.versions}
            accept={(): void => {
              services.clearRecovery();
              setCleared((times) => times + 1);
              notice.say('Earlier versions deleted');
            }}
          />
        </div>
      </Section>
      <Reset />
    </Page>
  );
}
/** Turning this off deletes work, so it asks first. Turning it on does not. */
function KeepVersions(): ReactElement {
  const save = usePreferenceChange();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Preference
        name="localRecovery"
        change={(keep): void => {
          if (keep) save('localRecovery', true);
          else setAsking(true);
        }}
      />
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogTitle>Stop keeping earlier versions?</AlertDialogTitle>
          <AlertDialogDescription>
            This deletes the earlier versions of all projects on this device. Home also
            stops saving your changes, so they are lost when you close or reload it. Save
            a copy first.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(): void => {
                setAsking(false);
                save('localRecovery', false);
              }}
            >
              Delete earlier versions
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
function Reset(): ReactElement {
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  return (
    <Section title="Reset">
      <Hint>
        Resetting keeps your model but does not end assistant access; do that in
        Connections.
      </Hint>
      <div className="settings-line">
        <ConfirmAction
          label="Reset preferences"
          message="Units, defaults, shortcuts, favourites, your role and render settings go back to how Home came. Projects, team and notes stay."
          destructive
          accept={(): void => {
            dispatch(preferencesChanged(resetWorkspacePreferences(preferences)));
            notice.say('Preferences reset');
          }}
        />
        <Button
          type="button"
          variant="ghost"
          onClick={(): void => {
            changeAppSession({ tab: 'connections' });
          }}
        >
          Connections
        </Button>
      </div>
    </Section>
  );
}

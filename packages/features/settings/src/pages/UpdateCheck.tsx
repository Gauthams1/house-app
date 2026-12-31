import { useState } from 'react';
import type { ReactElement } from 'react';
import type { UpdateInfo } from '@house/desktop-bridge';
import { Button } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { Preference } from '../fields/Preference';
import { Hint } from '../layout/Section';
import { useSettingsServices } from '../services/SettingsServices';
interface Check {
  message: string;
  /** The release to open, when there is one. */
  info?: UpdateInfo;
  run: () => Promise<void>;
  open: () => Promise<void>;
}
/** Asks the publisher's address for the latest version. Nothing is installed from here. */
function useUpdateCheck(): Check {
  const { updateFeed } = usePreferences();
  const { version } = useSettingsServices();
  const [found, setFound] = useState<Pick<Check, 'message' | 'info'>>({ message: '' });
  const bridge = window.houseDesktop;
  return {
    ...found,
    run: async (): Promise<void> => {
      setFound({ message: 'Checking…' });
      try {
        const info = await bridge?.checkUpdates(updateFeed);
        if (info) setFound({ message: updateText(info, version), info });
      } catch (error) {
        setFound({ message: reason(error, 'Update check failed') });
      }
    },
    open: async (): Promise<void> => {
      try {
        await bridge?.openRelease(found.info?.releaseURL ?? '');
      } catch {
        setFound({ ...found, message: 'Could not open the release page' });
      }
    },
  };
}
const updateText = (info: UpdateInfo, version: string): string =>
  info.version === version
    ? 'You have this version'
    : `Release ${info.version} is available`;
const reason = (error: unknown, otherwise: string): string =>
  error instanceof Error ? error.message : otherwise;
export function UpdateCheck(): ReactElement {
  const { updateFeed } = usePreferences();
  const { message, info, run, open } = useUpdateCheck();
  return (
    <>
      <Preference name="updateFeed" />
      <Hint>Enter the address your publisher gave you.</Hint>
      <div className="settings-line">
        <Button
          type="button"
          disabled={!updateFeed || !window.houseDesktop}
          onClick={(): void => void run()}
        >
          Check for updates
        </Button>
        {info && (
          <Button type="button" onClick={(): void => void open()}>
            Open release page
          </Button>
        )}
      </div>
      {message && <p role="status">{message}</p>}
      {!window.houseDesktop && <Hint>Checking for updates needs Home for macOS.</Hint>}
      <Hint>
        Opens the download page; unsigned updates are never installed automatically.
      </Hint>
    </>
  );
}

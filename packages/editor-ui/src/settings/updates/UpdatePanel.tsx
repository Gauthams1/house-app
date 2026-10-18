import { Button } from '@house/ui';
import { useReleaseCheck } from './useReleaseCheck';
import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
export function UpdatePanel(): ReactElement {
  const p = usePreferences();
  const { info, message, check, setMessage } = useReleaseCheck();
  return (
    <div className="settings-control">
      <Button
        type="button"
        disabled={!p.updateFeed || !window.houseDesktop}
        onClick={(): void => {
          void check();
        }}
      >
        Check release feed
      </Button>
      {info && (
        <Button
          type="button"
          onClick={(): void => {
            void window.houseDesktop?.openRelease(info.releaseURL).catch((): void => {
              setMessage('Could not open release page');
            });
          }}
        >
          Open release page
        </Button>
      )}
      <p role="status">{message}</p>
      <small>
        Manifest format: version (e.g. 0.1.0), releaseURL (HTTPS). A publisher feed must
        be provided. This opens the release page; no unsigned update is installed
        automatically.
      </small>
    </div>
  );
}

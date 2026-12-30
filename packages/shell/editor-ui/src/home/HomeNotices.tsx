import { useSyncExternalStore } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { usePreferences } from '@house/editor-react';
import { Button } from '@house/ui';
import { fileSession, subscribeFiles } from '../files/file-session';
import { downloadFile } from '../projects/project-transfer';
import { unreadableData } from '../projects/unreadable-recovery';
/** What stops Home from keeping or opening projects, in strips under the bar. */
export function HomeNotices({ problems }: { problems: string[] }): ReactElement {
  const { localRecovery } = usePreferences();
  const files = useSyncExternalStore(subscribeFiles, fileSession);
  const unreadable = unreadableData();
  const texts = [...problems, files.failed ? files.message : ''].filter(Boolean);
  return (
    <div className="home-notices">
      {!localRecovery && (
        <Notice>
          Saving is off, so projects are lost when you close or reload Home.
        </Notice>
      )}
      {unreadable ? <Unreadable text={unreadable} /> : null}
      {!unreadable && texts.map((text) => <Notice key={text}>{text}</Notice>)}
    </div>
  );
}
function Notice({ children }: { children: ReactNode }): ReactElement {
  return (
    <div role="alert" className="home-notice">
      {children}
    </div>
  );
}
function Unreadable({ text }: { text: string }): ReactElement {
  return (
    <Notice>
      <b>Saved data can&rsquo;t be read</b>
      <span>
        Nothing is saved until you open a project file or start a new project. Home has
        kept the unreadable data.
      </span>
      <Button
        variant="outline"
        onClick={(): void => {
          void downloadFile('home-unreadable-data.txt', text, 'text/plain');
        }}
      >
        Save a copy of the data
      </Button>
    </Notice>
  );
}

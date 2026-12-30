import { useEffect, useState } from 'react';
import type { McpPolicy, McpPolicyState } from '@house/desktop-bridge';
import { browserPolicy, readPolicy, savePolicy } from './policy-store';
import { policyChanges } from './policy-text';
import { plainError } from './useConnection';
interface PolicyData {
  saved: McpPolicyState;
  /** What the page shows. Nothing of it counts until it is applied. */
  draft: McpPolicy;
  busy: boolean;
  /** Whether `saved` is what the server enforces, not a stand-in for it. */
  loaded: boolean;
  message: string;
  failed: boolean;
}
export interface PolicyEditor extends PolicyData {
  /** How many switches differ from what is saved. */
  changes: number;
  /** Nothing can be changed before it is known what is saved. */
  locked: boolean;
  edit: (draft: McpPolicy) => void;
  discard: () => void;
  reload: () => Promise<void>;
  apply: () => Promise<void>;
}
/** Tool permissions as a draft, saved in one go. Saving ends edit permission. */
export function usePolicy(afterApply: () => Promise<void>): PolicyEditor {
  const [data, setData] = useState(firstPolicy);
  const set = (change: Partial<PolicyData>): void => {
    setData(onto({ message: '', failed: false, ...change }));
  };
  async function reload(): Promise<void> {
    set({ busy: true });
    set(await read());
  }
  async function apply(): Promise<void> {
    set({ busy: true });
    try {
      const saved = await savePolicy(data.draft, data.saved.revision);
      set({
        saved,
        draft: saved.policy,
        busy: false,
        loaded: true,
        message: applied(),
      });
      await afterApply();
    } catch (error) {
      const message = plainError(error, 'The permissions were not saved.');
      set({ busy: false, message, failed: true });
    }
  }
  useEffect((): void => {
    if (!window.houseDesktop) return;
    void read().then((next) => {
      setData(onto(next));
    });
  }, []);
  return {
    ...data,
    changes: policyChanges(data.saved.policy, data.draft),
    locked: data.busy || !data.loaded,
    edit: (draft): void => {
      set({ draft });
    },
    discard: (): void => {
      set({ draft: data.saved.policy, message: 'Changes discarded.' });
    },
    reload,
    apply,
  };
}
const onto =
  (change: Partial<PolicyData>) =>
  (before: PolicyData): PolicyData => ({ ...before, ...change });
function firstPolicy(): PolicyData {
  const saved = browserPolicy();
  const desktop = Boolean(window.houseDesktop);
  return {
    saved,
    draft: saved.policy,
    busy: desktop,
    loaded: !desktop,
    message: '',
    failed: false,
  };
}
async function read(): Promise<Partial<PolicyData>> {
  try {
    const saved = await readPolicy();
    return { saved, draft: saved.policy, busy: false, loaded: true };
  } catch {
    return {
      busy: false,
      loaded: false,
      failed: true,
      message:
        'The saved permissions could not be read. Restart Home after an update, then select Reload saved.',
    };
  }
}
const applied = (): string =>
  window.houseDesktop
    ? 'Permissions applied. Edit permission has ended. Restart the session of your assistants so that they see the change.'
    : 'Saved in this browser. Home for macOS does not use these permissions.';

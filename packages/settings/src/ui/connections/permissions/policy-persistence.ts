import { parseMcpPolicyState } from '@house/desktop-bridge';
import { browserPolicy, saveBrowserPolicy } from './browser-policy';
import type { PolicyData, SetPolicyData } from './policy-types';
export function initialPolicyData(): PolicyData {
  const saved = browserPolicy();
  return {
    saved,
    draft: saved.policy,
    busy: !!window.houseDesktop,
    loaded: !window.houseDesktop,
    message: '',
  };
}
export async function loadPolicy(set: SetPolicyData): Promise<void> {
  set((s) => ({ ...s, busy: true }));
  try {
    const state = window.houseDesktop
      ? parseMcpPolicyState(await window.houseDesktop.mcpPolicy())
      : browserPolicy();
    set({ saved: state, draft: state.policy, busy: false, loaded: true, message: '' });
  } catch {
    set((s) => ({
      ...s,
      busy: false,
      loaded: false,
      message:
        'Could not load native permissions. Restart House after updating, then Reload saved policy.',
    }));
  }
}
export async function applyPolicy(
  data: PolicyData,
  set: SetPolicyData,
  after: () => Promise<void>,
): Promise<void> {
  set((s) => ({ ...s, busy: true }));
  try {
    const saved = window.houseDesktop
      ? parseMcpPolicyState(
          await window.houseDesktop.setMcpPolicy({
            policy: data.draft,
            revision: data.saved.revision,
          }),
        )
      : saveBrowserPolicy(data.draft, data.saved.revision);
    set({
      saved,
      draft: saved.policy,
      busy: false,
      loaded: true,
      message: window.houseDesktop
        ? 'Native exposure policy saved. Project edit grant revoked; reconnect clients to refresh discovery.'
        : 'Browser draft saved. Native server permissions are unchanged.',
    });
    await after();
  } catch (e) {
    set((s) => ({
      ...s,
      busy: false,
      message:
        e instanceof Error ? e.message : 'Could not save permissions. Draft retained.',
    }));
  }
}

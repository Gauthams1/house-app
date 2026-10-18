import { useEffect, useState } from 'react';
import { parseMcpPolicyState } from '@house/desktop-bridge';
import { initialPolicyData } from './policy-persistence';
import { policyActions } from './policy-actions';
import type { McpPolicyEditor, SetPolicyData } from './policy-types';
export type { McpPolicyEditor } from './policy-types';
export function useMcpPolicy(afterApply: () => Promise<void>): McpPolicyEditor {
  const [data, setData] = useState(initialPolicyData);
  useEffect(() => {
    const bridge = window.houseDesktop;
    if (!bridge) return;
    void Promise.resolve()
      .then(() => bridge.mcpPolicy())
      .then((value) => {
        const saved = parseMcpPolicyState(value);
        setData({ saved, draft: saved.policy, busy: false, loaded: true, message: '' });
      })
      .catch(() => {
        loadError(setData);
      });
  }, []);
  return {
    ...data,
    ...policyActions(data, setData, afterApply),
    dirty: JSON.stringify(data.saved.policy) !== JSON.stringify(data.draft),
  };
}

function loadError(set: SetPolicyData): void {
  set((s) => ({
    ...s,
    busy: false,
    loaded: false,
    message:
      'Could not load native permissions. Restart House after updating, then Reload saved policy.',
  }));
}

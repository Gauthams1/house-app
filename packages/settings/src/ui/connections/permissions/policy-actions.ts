import type { PolicyActions, PolicyData, SetPolicyData } from './policy-types';
import { loadPolicy, applyPolicy } from './policy-persistence';
export function policyActions(
  data: PolicyData,
  set: SetPolicyData,
  after: () => Promise<void>,
): PolicyActions {
  return {
    reload: () => loadPolicy(set),
    apply: () => applyPolicy(data, set, after),
    scope: (id, mode, value): void => {
      set((s) => ({
        ...s,
        draft: {
          ...s.draft,
          scopes: { ...s.draft.scopes, [id]: { ...s.draft.scopes[id], [mode]: value } },
        },
      }));
    },
    tool: (name, enabled): void => {
      set((s) => ({
        ...s,
        draft: {
          ...s.draft,
          disabledTools: enabled
            ? s.draft.disabledTools.filter((n) => n !== name)
            : [...new Set([...s.draft.disabledTools, name])],
        },
      }));
    },
    preset: (policy): void => {
      set((s) => ({ ...s, draft: policy }));
    },
    discard: (): void => {
      set((s) => ({ ...s, draft: s.saved.policy, message: 'Draft discarded.' }));
    },
  };
}

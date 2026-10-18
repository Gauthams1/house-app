import { Button } from '@house/ui';
import { ProposalDiff } from './ProposalDiff';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { elementChanged } from '@house/editor-state';
import {
  useEditorDispatch,
  useVisibleWorkspace,
  selectedElement,
} from '@house/editor-react';
export function Assistant(): ReactElement {
  const [proposal, setProposal] = useState<{ revision: number; y: number } | null>(null);
  const dispatch = useEditorDispatch();
  const state = useVisibleWorkspace();
  const sofa = selectedElement(state.elements, 'F01');
  const stale = proposal?.revision !== state.revision;
  function apply(): void {
    if (!sofa || !proposal || stale || state.readOnly) return;
    dispatch(elementChanged({ ...sofa, y: 2.8 }));
    setProposal(null);
  }
  return (
    <section className="assistant" aria-label="Assistant proposal demo">
      <h2>Assistant proposal · design concept</h2>
      <small>Scripted local preview · configure MCP access in Settings.</small>
      {proposal ? (
        <>
          <ProposalDiff
            before={proposal.y}
            base={proposal.revision}
            current={state.revision}
          />
          <StaleProposal stale={stale} />
          <Button onClick={apply} disabled={!sofa || stale || state.readOnly}>
            Apply move
          </Button>
          <Button
            type="button"
            onClick={(): void => {
              setProposal(null);
            }}
          >
            Reject
          </Button>
        </>
      ) : (
        <Button
          type="button"
          disabled={!sofa || state.readOnly}
          onClick={(): void => {
            setProposal({ revision: state.revision, y: sofa?.y ?? 0 });
          }}
        >
          Preview sofa arrangement
        </Button>
      )}
    </section>
  );
}

function StaleProposal({ stale }: { stale: boolean }): ReactElement | null {
  return stale ? (
    <p role="alert">The model changed. Reject and request a fresh preview.</p>
  ) : null;
}

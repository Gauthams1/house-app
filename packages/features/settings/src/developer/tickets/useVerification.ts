import { useState } from 'react';
import type { Ticket } from './schema';
import { clearVerification, readVerification, saveVerification } from './verification';
import type { ManualCheck, StoredChecks } from './verification';
export interface VerificationState extends StoredChecks {
  change: (id: string, check: ManualCheck) => void;
  reset: () => void;
}
export function useVerification(ticket: Ticket): VerificationState {
  const [state, setState] = useState(() => readVerification(ticket));
  function change(id: string, check: ManualCheck): void {
    if (state.blocked) return;
    const record = { ...state.record, checks: { ...state.record.checks, [id]: check } };
    try {
      saveVerification(ticket, record);
      setState({ ...state, record, error: '' });
    } catch {
      const error =
        'Not saved on this device. Export a copy before you leave this ticket.';
      setState({ ...state, record, error });
    }
  }
  function reset(): void {
    try {
      setState(clearVerification(ticket));
    } catch {
      setState({ ...state, error: 'The notes could not be cleared. Try again.' });
    }
  }
  return { ...state, change, reset };
}

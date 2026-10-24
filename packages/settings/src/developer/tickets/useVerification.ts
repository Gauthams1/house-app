import { useState } from 'react';
import type { Ticket } from './schema';
import { emptyVerification, parseVerification, saveVerification } from './verification';
import type { ManualCheck, Verification } from './verification';
interface State {
  record: Verification;
  error: string;
  blocked: boolean;
  original: string;
}
function initial(ticket: Ticket): State {
  let original = '';
  try {
    original = localStorage.getItem(`house-ticket-checks-v1:${ticket.id}`) ?? '';
    const record = original
      ? parseVerification(JSON.parse(original) as unknown, ticket)
      : emptyVerification(ticket);
    return { record, error: '', blocked: false, original };
  } catch (error) {
    return {
      record: emptyVerification(ticket),
      error: message(error),
      blocked: true,
      original,
    };
  }
}
function message(error: unknown): string {
  return error instanceof Error ? error.message : 'Device storage is unavailable.';
}
export function useVerification(ticket: Ticket): State & {
  change: (id: string, check: ManualCheck) => void;
  reset: () => void;
} {
  const [state, setState] = useState(() => initial(ticket));
  function change(id: string, check: ManualCheck): void {
    if (state.blocked) return;
    const record = { ...state.record, checks: { ...state.record.checks, [id]: check } };
    try {
      saveVerification(ticket, record);
      setState({ ...state, record, error: '' });
    } catch (error) {
      setState({
        ...state,
        record,
        error: `${message(error)} Notes are in memory; export a copy.`,
      });
    }
  }
  function reset(): void {
    try {
      localStorage.removeItem(`house-ticket-checks-v1:${ticket.id}`);
      setState({
        record: emptyVerification(ticket),
        error: '',
        blocked: false,
        original: '',
      });
    } catch (error) {
      setState({ ...state, error: message(error) });
    }
  }
  return { ...state, change, reset };
}

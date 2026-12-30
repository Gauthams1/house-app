import { useState } from 'react';
interface Attempt {
  /** Why the last attempt was refused. */
  problem: string;
  attempt: (run: () => string) => void;
}
/** Runs a command for a control that has no text of its own, and keeps the reason. */
export function useAttempt(): Attempt {
  const [problem, setProblem] = useState('');
  return {
    problem,
    attempt: (run): void => {
      setProblem(run());
    },
  };
}

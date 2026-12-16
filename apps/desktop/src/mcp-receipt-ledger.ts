export interface ReceiptLedgerDeps {
  now: () => number;
  epoch: () => number;
  limits: { ledger: number; ledgerTtlMs: number };
}
interface Entry {
  payload: string;
  result: Promise<unknown>;
  epoch: number;
  at: number;
}
export class ReceiptLedger {
  private readonly entries = new Map<string, Entry>();
  constructor(private readonly deps: ReceiptLedgerDeps) {}
  size(): number {
    return this.entries.size;
  }
  recall(key: string, payload: string): Promise<unknown> | undefined {
    const entry = this.entries.get(key);
    if (entry && !this.live(entry)) this.entries.delete(key);
    const current = this.entries.get(key);
    if (!current) return undefined;
    if (current.payload !== payload)
      throw new Error('Idempotency key was reused with different arguments');
    return current.result;
  }
  // Only a delivered, committed receipt stays under its key. A rejected or
  // failed outcome is forgotten so the caller can retry once the cause is fixed;
  // the revision and "before" hash checks still refuse a second commit.
  record(
    key: string,
    payload: string,
    result: Promise<unknown>,
    cap: number = this.deps.limits.ledger,
  ): void {
    const { entries } = this;
    for (const [name, entry] of entries) if (!this.live(entry)) entries.delete(name);
    while (entries.size >= cap) entries.delete(entries.keys().next().value ?? '');
    const entry = {
      payload,
      result,
      epoch: this.deps.epoch(),
      at: this.deps.now(),
    };
    entries.set(key, entry);
    const forget = (): void => {
      if (entries.get(key) === entry) entries.delete(key);
    };
    void result.then((outcome): void => {
      if (!committed(outcome)) forget();
    }, forget);
  }
  private live(entry: Entry): boolean {
    return (
      entry.epoch === this.deps.epoch() &&
      this.deps.now() - entry.at <= this.deps.limits.ledgerTtlMs
    );
  }
}
function committed(outcome: unknown): boolean {
  return (
    typeof outcome === 'object' &&
    outcome !== null &&
    'revision' in outcome &&
    typeof outcome.revision === 'number' &&
    !('error' in outcome && outcome.error)
  );
}

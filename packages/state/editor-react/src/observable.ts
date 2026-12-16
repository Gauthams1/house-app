/** Decides whether two values are the same state; equal values never notify. */
export type Equality<T> = (current: T, next: T) => boolean;
export type Listener = () => void;

/**
 * Observer-pattern state holder shaped for `useSyncExternalStore`: `get` returns the
 * same reference until a change lands, and `subscribe` returns its own unsubscribe.
 */
export class Observable<T> {
  private readonly listeners = new Set<Listener>();
  private value: T;
  private readonly equals: Equality<T>;

  constructor(initial: T, equals: Equality<T> = Object.is) {
    this.value = initial;
    this.equals = equals;
  }

  /** Arrow fields keep one stable identity, so they can be handed to React unbound. */
  readonly get = (): T => this.value;

  readonly subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return (): void => {
      this.listeners.delete(listener);
    };
  };

  /** Stores `next` and notifies; returns false (and stays silent) when it is equal. */
  set(next: T): boolean {
    if (this.equals(this.value, next)) return false;
    this.value = next;
    this.notify();
    return true;
  }

  update(change: (current: T) => T): boolean {
    return this.set(change(this.value));
  }

  /** Swaps the value without notifying, for (re)initialisation before anyone listens. */
  reset(next: T): void {
    this.value = next;
  }

  notify(): void {
    for (const listener of this.listeners) listener();
  }
}

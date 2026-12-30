import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WindowClosing, canLose } from './window-closing';
vi.mock('electron', () => ({ app: {} }));
const open = { activeProjectId: 'p1', readOnly: false };
const deps = {
  ask: vi.fn(),
  keep: vi.fn(() => Promise.resolve()),
  show: vi.fn(),
  close: vi.fn(),
  quit: vi.fn(),
};
let closing = new WindowClosing(deps);
const wait = (time: number): Promise<unknown> => vi.advanceTimersByTimeAsync(time);
async function closeWithoutLoss(): Promise<void> {
  closing.request();
  closing.answer('close');
  await wait(0);
  closing.closed();
}
beforeEach((): void => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  closing = new WindowClosing(deps);
  closing.know(open);
});
afterEach((): void => {
  vi.useRealTimers();
});
it('asks only when an open project can have changes', () => {
  expect(canLose(open)).toBe(true);
  expect(canLose({ ...open, readOnly: true })).toBe(false);
  expect(canLose({ ...open, activeProjectId: '' })).toBe(false);
  // The page has not said anything yet, so nobody can have changed anything.
  expect(canLose(undefined)).toBe(false);
});
it('closes at once when nothing can be lost', () => {
  closing.know({ ...open, readOnly: true });
  expect(closing.request()).toBe(true);
  expect(deps.ask).not.toHaveBeenCalled();
});
it('closes and quits after the page has written the last change', async () => {
  closing.quit();
  expect(closing.request()).toBe(false);
  await closeWithoutLoss();
  expect(deps.keep).toHaveBeenCalledOnce();
  expect(deps.close).toHaveBeenCalledExactlyOnceWith(false);
  expect(closing.request()).toBe(true);
  expect(deps.quit).toHaveBeenCalledOnce();
});
it('waits for a person as long as it takes', async () => {
  closing.request();
  closing.answer('ask');
  await wait(60_000);
  expect(deps.show).toHaveBeenCalledOnce();
  expect(deps.close).not.toHaveBeenCalled();
});
it('does not quit any more after someone said no', async () => {
  closing.quit();
  closing.request();
  closing.answer('stay');
  await closeWithoutLoss();
  expect(deps.close).toHaveBeenCalledOnce();
  expect(deps.quit).not.toHaveBeenCalled();
});
it('closes a page by force that does not answer', async () => {
  closing.request();
  await wait(2900);
  expect(deps.keep).not.toHaveBeenCalled();
  // Closing it again does not start the wait again, or the window would never close.
  expect(closing.request()).toBe(false);
  await wait(200);
  expect(deps.close).toHaveBeenCalledExactlyOnceWith(true);
});
it('keeps what it can before the window is gone', async () => {
  let kept = (): void => undefined;
  const writing = new Promise<void>((resolve) => {
    kept = resolve;
  });
  deps.keep.mockReturnValueOnce(writing);
  closing.request();
  await wait(3100);
  expect(deps.close).not.toHaveBeenCalled();
  kept();
  await wait(0);
  expect(deps.close).toHaveBeenCalledOnce();
});
it('takes no answer that nobody asked for', async () => {
  closing.answer('close');
  await wait(5000);
  expect(deps.close).not.toHaveBeenCalled();
});

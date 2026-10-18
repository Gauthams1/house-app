import { expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import { stagedFieldKey } from '@house/ui';
interface FieldFixture {
  key: string;
  currentTarget: { value: string; blur: Mock };
  preventDefault: Mock;
  stopPropagation: Mock;
}
function fieldKey(key: string): FieldFixture {
  return {
    key,
    currentTarget: { value: '7', blur: vi.fn() },
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  };
}
it('cancels before blur and blocks Escape from dismissing the parent', (): void => {
  const event = fieldKey('Escape');
  event.currentTarget.blur.mockImplementation((): void => {
    expect(event.currentTarget.value).toBe('5');
  });
  stagedFieldKey(event, '5');
  expect(event.preventDefault).toHaveBeenCalledOnce();
  expect(event.currentTarget.blur).toHaveBeenCalledOnce();
  expect(event.stopPropagation).toHaveBeenCalledOnce();
});
it('commits once on Enter without submitting the containing form', (): void => {
  const event = fieldKey('Enter');
  stagedFieldKey(event, '5');
  expect(event.currentTarget.value).toBe('7');
  expect(event.preventDefault).toHaveBeenCalledOnce();
  expect(event.currentTarget.blur).toHaveBeenCalledOnce();
});
it('leaves Tab navigation intact and blocks editor shortcuts while typing', (): void => {
  const event = fieldKey('Tab');
  stagedFieldKey(event, '5');
  expect(event.preventDefault).not.toHaveBeenCalled();
  expect(event.currentTarget.blur).not.toHaveBeenCalled();
  expect(event.stopPropagation).toHaveBeenCalledOnce();
});

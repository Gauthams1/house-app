import { expect, it } from 'vitest';
import { buttonVariants } from './button-variants';

function classes(variant: 'outline' | 'secondary' | 'ghost' | 'default'): string[] {
  return buttonVariants({ variant }).split(' ');
}

// Regression: the Button primitive set data-slot, which the old global pressed rule
// excluded, so aria-pressed buttons rendered identically pressed and unpressed.
it.each(['outline', 'secondary', 'ghost'] as const)(
  'cuts a pressed %s button out in ink, unlike hover',
  (variant) => {
    expect(classes(variant)).toContain('aria-pressed:bg-ink');
    expect(classes(variant)).toContain('aria-pressed:text-tray');
    expect(classes(variant)).not.toContain('hover:bg-ink');
  },
);

it('keeps foam and its shadow for the next step only', () => {
  expect(classes('default')).toContain('bg-primary');
  for (const variant of ['outline', 'secondary', 'ghost'] as const)
    expect(classes(variant)).not.toContain('shadow-piece');
});

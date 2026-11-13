import { expect, it } from 'vitest';
import { buttonVariants } from './button-variants';

// Regression: the Button primitive set data-slot, which the old global pressed rule
// excluded, so aria-pressed buttons rendered identically pressed and unpressed.
it.each(['outline', 'secondary', 'ghost'] as const)(
  'styles the pressed state of the %s variant',
  (variant) => {
    const classes = buttonVariants({ variant }).split(' ');
    expect(classes).toContain('aria-pressed:bg-secondary');
  },
);

it('gives bordered variants an accent edge so pressed differs from hover', () => {
  for (const variant of ['outline', 'secondary'] as const) {
    const classes = buttonVariants({ variant }).split(' ');
    expect(classes).toContain('aria-pressed:border-primary');
    expect(classes).toContain('aria-pressed:ring-primary');
  }
});

it('gives borderless ghost buttons accent text for the pressed state', () => {
  expect(buttonVariants({ variant: 'ghost' }).split(' ')).toContain(
    'aria-pressed:text-primary',
  );
});

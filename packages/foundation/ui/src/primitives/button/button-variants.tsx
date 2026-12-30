import { cva } from 'class-variance-authority';
// The next step is foam and throws a shadow; everything else is a flat piece of card.
// A pressed toggle is cut: ink with the tray's colour on it, like a wall in section.
const cut = 'aria-pressed:bg-ink aria-pressed:text-tray';
const off =
  'disabled:bg-transparent disabled:text-muted-foreground disabled:shadow-[inset_0_0_0_1px_var(--rule)]';
const card = `bg-secondary hover:bg-hover aria-expanded:bg-hover ${cut} ${off}`;
const buttonVariants = cva(
  'group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-[7px] rounded-sm text-sm font-medium whitespace-nowrap transition-[background-color,box-shadow,translate] duration-100 select-none active:translate-px disabled:pointer-events-none data-disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default: `bg-primary font-semibold text-primary-foreground shadow-piece hover:bg-[color-mix(in_srgb,var(--foam)_86%,white)] active:translate-0.5 active:shadow-none ${off}`,
        outline: card,
        secondary: card,
        ghost: `bg-transparent hover:bg-secondary aria-expanded:bg-secondary ${cut} disabled:opacity-45 data-disabled:opacity-45`,
        destructive: `bg-secondary text-destructive hover:bg-bad-wash ${off}`,
        link: 'text-foam-line underline decoration-1 underline-offset-3 disabled:text-muted-foreground',
      },
      size: {
        default: 'h-8 px-3',
        xs: 'h-6 gap-1 px-2 text-xs',
        sm: 'h-7 px-2.5 text-xs',
        lg: 'h-10 px-5.5 text-lg',
        icon: 'size-8',
        'icon-xs': 'size-6',
        'icon-sm': 'size-7',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);
export { buttonVariants };

import { cva } from 'class-variance-authority';

const badgeVariants = cva(
  'inline-flex h-[18px] w-fit shrink-0 items-center gap-1 rounded-sm px-1.5 text-xs font-medium whitespace-nowrap tabular-nums',
  {
    variants: {
      variant: {
        default: 'bg-ink text-tray',
        secondary: 'bg-secondary',
        destructive: 'bg-bad-wash text-destructive',
        outline: 'shadow-[inset_0_0_0_1px_var(--edge)]',
        ghost: 'px-0 text-muted-foreground',
        link: 'px-0 text-foam-line underline underline-offset-3',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);
export { badgeVariants };

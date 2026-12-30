import { cva } from 'class-variance-authority';
/** `line` heads a panel; `default` is a segmented choice of a few. */
const tabsListVariants = cva('group/tabs-list flex', {
  variants: {
    variant: {
      default: 'h-8 w-fit rounded-sm bg-secondary',
      line: 'h-10 w-full shadow-[inset_0_-1px_0_var(--rule)]',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});
export { tabsListVariants };

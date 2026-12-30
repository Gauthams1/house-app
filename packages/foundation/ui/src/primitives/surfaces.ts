/** A sheet laid on the table: a drawn edge and a hard shadow to the right and down. */
export const laidSheet =
  'rounded-sm border border-input bg-popover text-sm text-popover-foreground shadow-laid outline-none';
export const menuSheet = `z-50 max-h-(--available-height) w-max max-w-80 min-w-50 overflow-x-hidden overflow-y-auto p-[5px] ${laidSheet}`;
export const menuRow =
  'relative flex min-h-[30px] cursor-default items-center gap-[9px] rounded-sm px-[9px] text-sm outline-none select-none focus:bg-accent data-disabled:pointer-events-none data-disabled:text-muted-foreground data-inset:pl-[34px] data-open:bg-accent data-popup-open:bg-accent';
export const menuNote =
  'px-[9px] py-[5px] text-xs text-muted-foreground data-inset:pl-[34px]';
/** Dialogs sit on whole pixels: centred by margins, not by a half-pixel translate. */
export const dialogSheet = `fixed inset-0 z-50 m-auto grid h-fit max-h-[calc(100vh-48px)] w-[min(480px,calc(100vw-32px))] gap-3.5 overflow-y-auto px-5 pt-4 pb-4.5 ${laidSheet}`;
export const dialogFooter =
  '-mx-5 flex justify-end gap-2 border-t border-border px-5 pt-3.5';
export const dialogTitle = 'm-0 font-name text-[20px] leading-6 font-bold';
/** A white card with a drawn base line, to write on. */
export const field =
  'rounded-t-sm bg-field text-sm text-foreground tabular-nums shadow-[inset_0_-1px_0_var(--edge)] placeholder:text-muted-foreground placeholder:opacity-100 hover:shadow-[inset_0_-2px_0_var(--edge)] [&[readonly]]:bg-transparent [&[readonly]]:shadow-[inset_0_-1px_0_var(--rule)] disabled:bg-transparent disabled:text-muted-foreground disabled:shadow-[inset_0_-1px_0_var(--rule)] aria-invalid:shadow-[inset_0_-2px_0_var(--bad)]';

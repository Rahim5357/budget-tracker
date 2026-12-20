/**
 * Border, colours and states shared by every control, without height or font size,
 * for controls that need their own (such as the large amount field).
 */
export const CONTROL_BASE_CLASSES =
  'w-full min-w-0 rounded-control border border-input-border bg-card px-3.5 text-ink ' +
  'placeholder:text-ink-muted/80 transition-colors hover:border-ink-muted/50 ' +
  'focus:border-primary focus:ring-3 focus:ring-primary/15 focus:outline-none ' +
  'aria-invalid:border-danger aria-invalid:focus:ring-danger/15 ' +
  'data-invalid:border-danger data-invalid:focus:ring-danger/15'

/** Shared look for floating panels such as the Select menu and the date picker. */
export const POPOVER_CLASSES =
  'rounded-card border border-line bg-card shadow-[0_16px_40px_-12px_rgb(20_24_31/0.22)]'

/** Shared look for text inputs, selects and date pickers: 44 tall, 10px corners. */
export const CONTROL_CLASSES = `${CONTROL_BASE_CLASSES} h-11 text-body`

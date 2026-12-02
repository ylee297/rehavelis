// Shared class names for the few control styles used across the app (docs/design-system.md).
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const primaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 py-2 font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:opacity-40 " +
  focusRing;

export const secondaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-md border-[1.5px] border-primary px-5 py-2 font-semibold text-primary transition-colors duration-150 hover:bg-surface-subtle disabled:opacity-40 " +
  focusRing;

export const quietLink =
  "text-sm text-ink-muted underline underline-offset-4 hover:text-ink " + focusRing;

import { cx } from "class-variance-authority";
import type { ComponentProps } from "react";

/** The classes of a field, without the distances at its sides. */
export const field =
  "w-full rounded-full border border-outline bg-surface-container-lowest py-2 text-on-surface placeholder:text-on-surface-variant";

/** A text field with space for an icon at the start. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input className={cx(field, "ps-10 pe-4", className)} {...props} />
  );
}

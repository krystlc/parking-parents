import { cx } from "class-variance-authority";
import type { ComponentProps } from "react";

/** A text field with space for an icon at the start. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cx(
        "w-full rounded-full border border-outline bg-surface-container-lowest ps-10 pe-4 py-2 text-on-surface placeholder:text-on-surface-variant",
        className,
      )}
      {...props}
    />
  );
}

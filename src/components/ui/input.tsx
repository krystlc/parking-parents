import { cva, cx, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const inputVariants = cva(
  "w-full rounded-full border border-outline bg-surface-container-lowest py-2 placeholder:text-on-surface-variant",
  {
    variants: {
      /** Keeps space for an icon at the start, or for a button at the end. */
      space: {
        start: "ps-10 pe-4",
        end: "ps-4 pe-32",
      },
    },
  },
);

type Props = ComponentProps<"input"> & Required<VariantProps<typeof inputVariants>>;

export function Input({ space, className, ...props }: Props) {
  return <input className={cx(inputVariants({ space }), className)} {...props} />;
}

import { cva, cx, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

/** The classes of a button. Astro files put them on a real `a` or `button`. Add only layout classes to them. */
export const buttonVariants = cva(
  "inline-flex items-center gap-2 rounded-full text-label-lg transition-colors disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-on-surface-variant",
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary hover:bg-primary-hover",
        secondary: "bg-secondary-container text-on-secondary-container hover:bg-secondary-container-hover",
        outline: "border border-outline bg-surface-container-lowest text-on-surface hover:bg-surface-container",
        ghost: "text-primary hover:bg-surface-container",
      },
      size: {
        sm: "px-4 py-1",
        /** The distance at the side does not become larger than on a phone with usual text. */
        md: "px-[min(1.5rem,7.5vw)] py-2",
        icon: "p-2",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ variant, size, className, type = "button", ...props }: Props) {
  return <button type={type} className={cx(buttonVariants({ variant, size }), className)} {...props} />;
}

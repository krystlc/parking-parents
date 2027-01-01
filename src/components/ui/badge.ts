import { cva } from "class-variance-authority";

/** The classes of a badge. Add only layout classes to them. */
export const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2 py-1", {
  variants: {
    variant: {
      primary: "bg-primary text-on-primary",
      secondary: "bg-secondary-container text-on-secondary-container",
      tertiary: "bg-tertiary-container text-on-tertiary-container",
      accent: "bg-petal-frost text-on-primary-container",
      outline: "border border-outline-variant text-on-surface-variant",
    },
    font: {
      sans: "text-label-sm",
      /** For a distance or a date. */
      mono: "font-mono text-mono-sm",
    },
  },
  defaultVariants: { variant: "primary", font: "sans" },
});

import { cva } from "class-variance-authority";

// For a `label` around an `input` with `sr-only`. The label shows the ring and the selection of the input.
const button =
  "group relative inline-flex items-center gap-1 cursor-pointer border border-outline-variant bg-surface-container-lowest text-on-surface text-label-sm transition-colors not-has-checked:hover:bg-surface-container has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";

/** The classes of a `label` around a check box or a radio button. Add only layout classes to them. */
export const optionVariants = cva("", {
  variants: {
    variant: {
      /** One of many choices, with an icon. */
      chip: `${button} rounded-full px-3 py-1`,
      /** One choice of a group, in a grid. */
      tab: `${button} justify-between rounded-md px-3 py-2`,
      /** A full line with a visible `input`. */
      row: "flex items-center gap-2 cursor-pointer rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2 transition-colors hover:bg-surface-container",
    },
  },
});

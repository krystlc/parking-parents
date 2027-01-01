import * as Dialog from "@radix-ui/react-dialog";
import { cva, cx, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { buttonVariants } from "./button.tsx";

export const Sheet = Dialog.Root;
/** Radix gives the focus back only to this element. Without it, use `onCloseAutoFocus` of `SheetContent`. */
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

// From the bottom on a small screen, from the side on a wide screen
const sheetVariants = cva(
  "fixed z-50 inset-x-0 bottom-0 max-h-full overflow-y-auto divide-y bg-surface text-on-surface rounded-t-xl outline-none [--sheet-from:0_100%] motion-safe:data-[state=open]:animate-sheet-in motion-safe:data-[state=closed]:animate-sheet-out sm:inset-y-0 sm:w-full sm:max-w-md",
  {
    variants: {
      side: {
        left: "sm:rounded-tl-none sm:rounded-r-xl sm:right-auto md:max-w-lg sm:[--sheet-from:-100%_0]",
        right: "sm:rounded-tr-none sm:rounded-l-xl sm:left-auto md:max-w-sm sm:[--sheet-from:100%_0]",
      },
    },
  },
);

type ContentProps = ComponentProps<typeof Dialog.Content> & Required<VariantProps<typeof sheetVariants>>;

/** A modal side panel. It needs a `SheetTitle`, which gives it its name. */
export function SheetContent({ side, className, ...props }: ContentProps) {
  return (
    <Dialog.Portal>
      {/* Radix does not see a click immediately after the opening, so the overlay also closes the sheet.
          `preventDefault` keeps the focus in the sheet until then. */}
      <Dialog.Close asChild>
        <Dialog.Overlay
          onMouseDown={(event) => event.preventDefault()}
          className="fixed inset-0 z-50 bg-surface-dim/75 motion-safe:data-[state=open]:animate-fade-in motion-safe:data-[state=closed]:animate-fade-out"
        />
      </Dialog.Close>
      {/* No sheet has a description. Without this value, Radix writes a warning. */}
      <Dialog.Content aria-describedby={undefined} className={cx(sheetVariants({ side }), className)} {...props} />
    </Dialog.Portal>
  );
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof Dialog.Title>) {
  return <Dialog.Title className={cx("text-headline-sm", className)} {...props} />;
}

/** The button with the X. */
export function SheetCloseIcon() {
  return (
    <SheetClose aria-label="Close" className={buttonVariants({ variant: "ghost", size: "icon" })}>
      <X className="shrink-0 size-5" />
    </SheetClose>
  );
}

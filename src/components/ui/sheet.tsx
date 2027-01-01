import * as Dialog from "@radix-ui/react-dialog";
import { cva, cx, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { buttonVariants } from "./button.tsx";

export const Sheet = Dialog.Root;
/** Radix gives the focus back only to this element. Without it, use `onCloseAutoFocus` of `SheetContent`. */
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

// From the bottom on a small screen, from the side on a wide screen. On a phone, the button that opens the sheet
// stays visible above it.
const sheet =
  "inset-x-0 bottom-0 max-h-[max(50dvh,calc(100dvh-7rem))] bg-surface rounded-t-xl [--sheet-from:0_100%] sm:inset-y-0 sm:max-h-full sm:w-full";

const sheetVariants = cva(
  "fixed z-50 overflow-y-auto divide-y text-on-surface -outline-offset-2 motion-safe:data-[state=open]:animate-sheet-in motion-safe:data-[state=closed]:animate-sheet-out",
  {
    variants: {
      side: {
        left: `${sheet} sm:rounded-tl-none sm:rounded-r-xl sm:right-auto sm:max-w-md md:max-w-lg sm:[--sheet-from:-100%_0]`,
        /** Large text makes it wider, but it always leaves a part of the map for the pin. */
        right: `${sheet} sm:rounded-tr-none sm:rounded-l-xl sm:left-auto sm:max-w-[min(28rem,100%-6rem)] md:max-w-[min(24rem,100%-6rem)] sm:[--sheet-from:100%_0]`,
        /** A card at the bottom of the part next to the rail. Use it only from 1024 pixels, and with `modal={false}`. */
        float:
          "bottom-6 right-6 left-[calc(100%/3+1.5rem)] xl:left-[calc(25%+1.5rem)] max-w-2xl max-h-[calc(100dvh-3rem)] rounded-lg border bg-surface-container-lowest [--sheet-from:0_calc(100%+1.5rem)]",
      },
    },
  },
);

type ContentProps = ComponentProps<typeof Dialog.Content> & Required<VariantProps<typeof sheetVariants>>;

/** A panel above the page. It needs a `SheetTitle`, which gives it its name. */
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

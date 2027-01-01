import { ArrowRight } from "lucide-react";
import type { MapPark } from "../../lib/filters.ts";
import { badgeVariants } from "../ui/badge.ts";
import { buttonVariants } from "../ui/button.tsx";
import { Sheet, SheetCloseIcon, SheetContent, SheetTitle } from "../ui/sheet.tsx";

interface Props {
  open: boolean;
  onClose: () => void;
  /** The last selected park. It stays while the panel closes. */
  park: MapPark | undefined;
  /** The marker that opened the preview. It gets the focus back. */
  marker: HTMLElement | undefined;
}

export default function ParkPreview({ open, onClose, park, marker }: Props) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side="right"
        className="max-sm:max-h-[40vh]"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          marker?.focus();
        }}
      >
        {park && (
          <div className="px-4 pt-9 pb-4 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <SheetTitle>{park.title}</SheetTitle>
                <p>{park.street}</p>
              </div>
              <SheetCloseIcon />
            </div>

            <div className="flex gap-2">
              {park.fenced && <span className={badgeVariants({ variant: "outline" })}>Fenced</span>}
              {park.shade && <span className={badgeVariants({ variant: "outline" })}>Shaded</span>}
              {park.terrain.map((terrain) => (
                <span key={terrain} className={`${badgeVariants({ variant: "secondary" })} capitalize`}>
                  {terrain}
                </span>
              ))}
            </div>

            <p className="line-clamp-2">{park.description}</p>

            <a href={`/parks/${park.slug}/`} className={`${buttonVariants()} w-full justify-between`}>
              View Full Details & Updates <ArrowRight className="shrink-0 size-5" />
            </a>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

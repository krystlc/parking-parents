import type { Map as LeafletMap } from "leaflet";
import { ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { MapPark } from "../../lib/filters.ts";
import { panToPin } from "../../lib/pan-to-pin.ts";
import { badgeVariants } from "../ui/badge.ts";
import { buttonVariants } from "../ui/button.tsx";
import { Sheet, SheetCloseIcon, SheetContent, SheetTitle } from "../ui/sheet.tsx";

interface Props {
  open: boolean;
  onClose: () => void;
  /** The last selected park. It stays while the panel closes. */
  park: MapPark | undefined;
  /** The park matches the filters, so the map has a pin for it. */
  hasPin: boolean;
  /** The marker that opened the preview. It gets the focus back. */
  marker: HTMLElement | undefined;
  map: RefObject<LeafletMap | null>;
  /** The preview is a card, and the page stays usable. In other cases it is a modal sheet. */
  wide: boolean;
}

export default function ParkPreview({ open, onClose, park, hasPin, marker, map, wide }: Props) {
  const isOpen = useRef(open);
  useEffect(() => {
    isOpen.current = open;
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()} modal={!wide}>
      <SheetContent
        side={wide ? "float" : "right"}
        // The card stays while a person moves the map or uses a filter
        onInteractOutside={(event) => wide && event.preventDefault()}
        // Not on a button: the next key of a person who types in the rail would press it
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          // The card becomes a sheet, or the sheet a card. The new one already has the focus.
          if (isOpen.current) return;
          // The pin is not on the page after a filter or a move of the map
          if (marker?.isConnected) marker.focus();
          else map.current?.getContainer().focus();
        }}
      >
        {park && <Details park={park} hasPin={hasPin} map={map} />}
      </SheetContent>
    </Sheet>
  );
}

function Details({ park, hasPin, map }: { park: MapPark; hasPin: boolean; map: Props["map"] }) {
  const root = useRef<HTMLDivElement>(null);
  const pinIsThere = useRef(hasPin);
  // Before the effect that moves the map to the matching parks
  useLayoutEffect(() => {
    pinIsThere.current = hasPin;
  }, [hasPin]);

  useEffect(() => {
    const panel = root.current!.closest<HTMLElement>("[role=dialog]")!;
    // Radix moves the focus only when the panel opens, not when a different pin changes the park
    if (!panel.contains(document.activeElement)) panel.focus();

    const leaflet = map.current!;
    // Without a pin, a move would only hide the pins of the matching parks
    const keep = (animate: boolean) => pinIsThere.current && panToPin(leaflet, [...park.coordinates], panel, animate);
    const keepPin = () => keep(true);
    // The observer also calls the function one time at the start
    const observer = new ResizeObserver(keepPin);
    observer.observe(panel);
    observer.observe(leaflet.getContainer());
    // Without an animation, so that the pin with the focus is never off the page
    const afterZoom = () => keep(false);
    leaflet.on("zoomend", afterZoom);
    return () => {
      observer.disconnect();
      leaflet.off("zoomend", afterZoom);
    };
  }, [park, map]);

  return (
    <div ref={root} className="space-y-3 px-4 pt-2 pb-4">
      <div className="wrap-break-word">
        {/* The close button is above the title, so the title has the full width */}
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 font-mono text-mono-sm uppercase text-primary">{park.street}</p>
          <SheetCloseIcon />
        </div>
        <SheetTitle>{park.title}</SheetTitle>
      </div>

      <div className="flex flex-wrap gap-2">
        {park.fenced && <span className={badgeVariants({ variant: "tertiary" })}>Fenced</span>}
        {park.shade && <span className={badgeVariants({ variant: "tertiary" })}>Shaded</span>}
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
  );
}

import { ArrowRight, X } from "lucide-react";
import { badge, button } from "../../lib/classes.ts";
import type { MapPark } from "../../lib/filters.ts";
import Panel from "./Panel.tsx";

interface Props {
  open: boolean;
  onClose: () => void;
  /** The last selected park. It stays while the panel closes. */
  park: MapPark | undefined;
}

export default function ParkPreview({ open, onClose, park }: Props) {
  return (
    <Panel open={open} onClose={onClose} side="right" labelledBy="preview-title" className="max-sm:max-h-[40vh]">
      {park && (
        <div className="px-4 pt-9 pb-4 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h2 id="preview-title" className="text-xl font-bold">
                {park.title}
              </h2>
              <p className="text-sm">{park.street}</p>
            </div>
            <button type="button" aria-label="Close" className={button("plain", "icon")} onClick={onClose}>
              <X className="shrink-0 size-5" />
            </button>
          </div>

          <div className="flex gap-2">
            {park.fenced && <span className={badge("plain")}>Fenced</span>}
            {park.shade && <span className={badge("plain")}>Shaded</span>}
            {park.terrain.map((terrain) => (
              <span key={terrain} className={`${badge("soft")} capitalize`}>
                {terrain}
              </span>
            ))}
          </div>

          <p className="text-sm line-clamp-2">{park.description}</p>

          <a href={`/parks/${park.slug}/`} className={`${button("solid", "lg")} w-full justify-between`}>
            View Full Details & Updates <ArrowRight className="shrink-0 size-5" />
          </a>
        </div>
      )}
    </Panel>
  );
}

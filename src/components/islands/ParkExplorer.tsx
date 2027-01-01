import { ListFilterPlus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { filterQuery, matchesFilters, parseFilters, type MapPark, type ParkFilters } from "../../lib/filters.ts";
import { buttonVariants } from "../ui/button.tsx";
import FilterPanel from "./FilterPanel.tsx";
import ParkMap from "./ParkMap.tsx";
import ParkPreview from "./ParkPreview.tsx";

/** The map page: the map, the filter panel, the park preview and the filters in the URL. */
export default function ParkExplorer({ parks }: { parks: MapPark[] }) {
  const [filters, setFilters] = useState(() => parseFilters(location.search));
  const [filterOpen, setFilterOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>();

  const matches = useMemo(() => parks.filter((park) => matchesFilters(park, filters)), [parks, filters]);

  const changeFilters = (next: ParkFilters) => {
    setFilters(next);
    history.replaceState(history.state, "", location.pathname + filterQuery(next));
  };

  const openPreview = useCallback((slug: string) => {
    setSelectedSlug(slug);
    setPreviewOpen(true);
  }, []);

  return (
    <div className="relative h-full">
      <button
        type="button"
        className={`${buttonVariants({ variant: "outline" })} absolute top-2 right-2 z-1001`}
        onClick={() => setFilterOpen(true)}
      >
        <ListFilterPlus className="shrink-0 size-6 text-secondary" />
        Filter
      </button>
      <ParkMap parks={matches} onSelect={openPreview} />
      <FilterPanel
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onChange={changeFilters}
      />
      <ParkPreview
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        park={parks.find((park) => park.slug === selectedSlug)}
      />
    </div>
  );
}

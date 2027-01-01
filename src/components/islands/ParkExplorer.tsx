import { useCallback, useMemo, useState } from "react";
import { filterQuery, matchesFilters, parseFilters, type MapPark, type ParkFilters } from "../../lib/filters.ts";
import FilterPanel from "./FilterPanel.tsx";
import ParkMap from "./ParkMap.tsx";
import ParkPreview from "./ParkPreview.tsx";

/** The map page: the map, the filter panel, the park preview and the filters in the URL. */
export default function ParkExplorer({ parks }: { parks: MapPark[] }) {
  const [filters, setFilters] = useState(() => parseFilters(location.search));
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selected, setSelected] = useState<{ slug: string; marker: HTMLElement | undefined }>();

  const matches = useMemo(() => parks.filter((park) => matchesFilters(park, filters)), [parks, filters]);

  const changeFilters = (next: ParkFilters) => {
    setFilters(next);
    history.replaceState(history.state, "", location.pathname + filterQuery(next));
  };

  const openPreview = useCallback((slug: string, marker: HTMLElement | undefined) => {
    setSelected({ slug, marker });
    setPreviewOpen(true);
  }, []);

  return (
    // `isolate` keeps the map controls, which have a high z-index, below the sheets
    <div className="on-map relative isolate h-full">
      <FilterPanel filters={filters} onChange={changeFilters} />
      <ParkMap parks={matches} onSelect={openPreview} />
      <ParkPreview
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        park={parks.find((park) => park.slug === selected?.slug)}
        marker={selected?.marker}
      />
    </div>
  );
}

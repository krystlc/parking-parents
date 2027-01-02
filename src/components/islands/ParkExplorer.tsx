import type { Map as LeafletMap } from "leaflet";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { stage } from "../../lib/classes.ts";
import { filterQuery, matchesFilters, parseFilters, type MapPark } from "../../lib/filters.ts";
import { useWide } from "../../lib/use-wide.ts";
import { FilterPanel, FilterRail } from "./FilterPanel.tsx";
import ParkMap from "./ParkMap.tsx";
import ParkPreview from "./ParkPreview.tsx";

/** The map page: the map, the filters, the park preview and the filters in the URL. */
export default function ParkExplorer({ parks }: { parks: MapPark[] }) {
  const wide = useWide();
  const map = useRef<LeafletMap>(null);
  const cities = useMemo(() => [...new Set(parks.map(({ city }) => city))].sort(), [parks]);
  const [filters, setFilters] = useState(() => parseFilters(location.search, cities));
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selected, setSelected] = useState<{ slug: string; marker: HTMLElement | undefined }>();

  // Equal for a search with one more space. Then `matches` stays the same, and the map does not move.
  const query = filterQuery(filters);
  const matches = useMemo(() => {
    const active = parseFilters(query, cities);
    return parks.filter((park) => matchesFilters(park, active));
  }, [parks, cities, query]);

  useEffect(() => {
    history.replaceState(history.state, "", location.pathname + query);
    // The link to the home page is outside this island. The links of the map to other sites can also have the path `/`.
    for (const link of document.links) {
      if (link.origin === location.origin && link.pathname === "/") link.href = `/${query}`;
    }
  }, [query]);

  const openPreview = useCallback((slug: string, marker: HTMLElement | undefined) => {
    setSelected({ slug, marker });
    setPreviewOpen(true);
  }, []);

  return (
    // From 1024 pixels, the filters and the map are in the columns of the page grid
    <div className="h-full lg:contents">
      {wide && <FilterRail filters={filters} cities={cities} onChange={setFilters} />}
      {/* `isolate` keeps the map controls, which have a high z-index, below the sheets */}
      <div className={`${stage} on-map relative isolate h-full`}>
        {/* The space at the left is for the zoom buttons, which have a size in pixels. The Filter button is first,
            so it stays at the top when large text makes the row wrap. */}
        <div
          data-map-bar
          className="pointer-events-none absolute top-2 right-2 left-[52px] z-1001 flex flex-row-reverse flex-wrap items-center justify-between gap-2 *:pointer-events-auto lg:flex-row"
        >
          {!wide && <FilterPanel filters={filters} cities={cities} onChange={setFilters} />}
          <p
            role="status"
            className="rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-mono text-mono-sm text-primary"
          >
            {matches.length} of {parks.length} parks
          </p>
        </div>
        <ParkMap ref={map} parks={matches} selected={previewOpen ? selected?.slug : undefined} onSelect={openPreview} />
      </div>
      <ParkPreview
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        park={parks.find((park) => park.slug === selected?.slug)}
        hasPin={matches.some((park) => park.slug === selected?.slug)}
        marker={selected?.marker}
        map={map}
        wide={wide}
      />
    </div>
  );
}

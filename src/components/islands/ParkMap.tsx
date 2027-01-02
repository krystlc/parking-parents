import {
  divIcon,
  Icon,
  type LatLngTuple,
  type LeafletKeyboardEvent,
  type LeafletMouseEvent,
  type Map as LeafletMap,
} from "leaflet";
import "leaflet/dist/leaflet.css";
import markerShadow from "leaflet/dist/images/marker-shadow.png?url";
import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import selectedPin from "../../assets/park-pin-selected.svg?url";
import pin from "../../assets/park-pin.svg?url";
import { createClusterIndex } from "../../lib/clusters.ts";
import { isInArea, type Area, type MapPark } from "../../lib/filters.ts";
import { PIN_SIZE } from "../../lib/pan-to-pin.ts";
import { EDGE, showPins } from "../../lib/show-pins.ts";

const TAMPA: LatLngTuple = [27.9506, -82.4572];
const MAX_ZOOM = 18;

const pinIcon = (iconUrl: string) =>
  new Icon({ iconUrl, iconSize: PIN_SIZE, iconAnchor: [12, 41], shadowUrl: markerShadow, shadowSize: [41, 41] });
const parkIcon = pinIcon(pin);
const selectedIcon = pinIcon(selectedPin);

const clusterIcon = (count: number) =>
  divIcon({ html: String(count), iconSize: [35, 35], className: "custom-cluster-icon" });

/** Leaflet gives a marker the role `button`, but no keys. */
const onPress = (action: (event: LeafletKeyboardEvent) => void) => (event: LeafletKeyboardEvent) => {
  if (event.originalEvent.key !== "Enter" && event.originalEvent.key !== " ") return;
  event.originalEvent.preventDefault(); // Space scrolls, and Enter would also press the button that gets the focus
  action(event);
};

const viewOf = (map: LeafletMap): { area: Area; zoom: number } => {
  const bounds = map.getBounds();
  return {
    area: { south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast() },
    zoom: map.getZoom(),
  };
};

interface Props {
  /** The parks that match the filters. */
  parks: MapPark[];
  /** The park with the open preview. */
  selected: string | undefined;
  onSelect: (slug: string, marker: HTMLElement | undefined) => void;
}

/** The markers and clusters of the parks in the visible area. */
function Markers({ parks, selected, onSelect }: Props) {
  const map = useMap();
  const [view, setView] = useState(() => viewOf(map));
  useMapEvents({ moveend: () => setView(viewOf(map)) });

  const { index, features } = useMemo(() => {
    const index = createClusterIndex(parks.filter((park) => isInArea(park.coordinates, view.area)));
    return { index, features: index.getClusters([-180, -90, 180, 90], view.zoom) };
  }, [parks, view]);

  return features.map(({ geometry, properties }) => {
    const [longitude, latitude] = geometry.coordinates as [number, number];
    const position: LatLngTuple = [latitude, longitude];

    if ("cluster" in properties) {
      const { cluster_id: id, point_count: count } = properties;
      const divide = () => {
        map.getContainer().focus(); // The cluster with the focus goes off the page
        map.setView(position, Math.min(index.getClusterExpansionZoom(id), MAX_ZOOM));
      };
      return (
        <Marker
          key={`cluster-${id}-${count}`}
          position={position}
          icon={clusterIcon(count)}
          title={`${count} parks`}
          eventHandlers={{
            click: divide,
            keydown: onPress(divide),
          }}
        />
      );
    }
    const select = (event: LeafletMouseEvent | LeafletKeyboardEvent) =>
      onSelect(properties.slug, event.target.getElement());
    return (
      <Marker
        key={properties.slug}
        position={position}
        icon={properties.slug === selected ? selectedIcon : parkIcon}
        title={properties.title}
        alt={properties.title}
        eventHandlers={{ click: select, keydown: onPress(select) }}
      />
    );
  });
}

/** After a change of the filters, the map shows all matching parks. A move by the visitor does not change `parks`. */
function MatchingView({ parks }: { parks: MapPark[] }) {
  const map = useMap();
  useEffect(() => {
    if (parks.length === 0) return;
    const { classList } = map.getPane("mapPane")!;
    const show = () => {
      // A move to the parks of the last filters can be active. Without one, `stop` would change the center a little.
      if (classList.contains("leaflet-pan-anim")) map.stop();
      showPins(map, parks.map(({ coordinates }) => [...coordinates]));
    };
    // During the animation of a zoom, Leaflet ignores a new view
    if (classList.contains("leaflet-zoom-anim")) map.once("moveend", show);
    else show();
    return () => void map.off("moveend", show);
  }, [map, parks]);
  return null;
}

/** Without a park to show at the start, the map moves to the visitor when the visitor permits it. */
function VisitorView({ parks }: { parks: MapPark[] }) {
  const map = useMap();
  const isOver = useRef(false);
  useEffect(() => {
    if (parks.length > 0) isOver.current = true;
  }, [parks]);
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        // The answer can come after a change of the filters. Then the map shows the parks.
        if (!isOver.current) map.setView([coords.latitude, coords.longitude], 13);
      },
      () => {}, // The map stays on Tampa
    );
  }, [map]);
  return null;
}

export default function ParkMap({ ref, ...props }: Props & { ref: Ref<LeafletMap> }) {
  // Only for the first view. `MatchingView` moves the map after a change of the filters.
  const [start] = useState(() => props.parks.map((park): LatLngTuple => [...park.coordinates]));
  const view =
    start.length > 0
      ? { bounds: start, boundsOptions: { padding: [EDGE, EDGE] as [number, number] } }
      : { center: TAMPA, zoom: 12 };

  return (
    <MapContainer ref={ref} className="h-full" maxZoom={MAX_ZOOM} {...view}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
      />
      <Markers {...props} />
      <MatchingView parks={props.parks} />
      {start.length === 0 && <VisitorView parks={props.parks} />}
    </MapContainer>
  );
}

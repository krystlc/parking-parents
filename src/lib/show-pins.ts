import { latLngBounds, point, type LatLngTuple, type Map as LeafletMap, type Point } from "leaflet";
import { PIN_SIZE, SPACE } from "./pan-to-pin.ts";

/** The space at each edge of the map, in pixels, when the map shows all parks. */
export const EDGE = 50;
/** A smaller area next to a panel cannot show the parks. Then the map uses its full size. */
const MIN_ROOM = 120;

interface Sides {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Moves the map to all pins, but only when a pin is not fully visible. The bar, the zoom buttons, the attribution and
 * an open panel can cover a pin. On a phone, the filter sheet leaves no space. Then the pins are visible after the sheet closes.
 */
export function showPins(map: LeafletMap, positions: LatLngTuple[]) {
  // Leaflet sees only a change of the window, and large text also changes the size of the map
  map.invalidateSize({ animate: false });
  const container = map.getContainer();
  const { left: x, top: y } = container.getBoundingClientRect();
  const { clientWidth: width, clientHeight: height } = container;
  const [pinWidth, pinHeight] = PIN_SIZE;

  const boxOf = (element: Element): Sides => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return { left: left - x, top: top - y, right: right - x, bottom: bottom - y };
  };
  const bar = [...container.parentElement!.querySelector("[data-map-bar]")!.children].map(boxOf);
  const zoomButtons = boxOf(container.querySelector(".leaflet-control-zoom")!);
  const attribution = boxOf(container.querySelector(".leaflet-control-attribution")!);
  const covers = [...bar, zoomButtons, attribution];

  // The position is the tip of the pin
  const side = pinWidth / 2 + SPACE;
  let free: Sides = {
    left: Math.max(EDGE, zoomButtons.right + side),
    top: Math.max(EDGE, ...bar.map(({ bottom }) => bottom + pinHeight + SPACE)),
    right: EDGE,
    bottom: Math.max(EDGE, height - attribution.top + SPACE),
  };
  const hasRoom = (area: Sides, room: number) =>
    width - area.left - area.right >= room && height - area.top - area.bottom >= room;

  const panel = document.querySelector<HTMLElement>("[role=dialog][data-state=open]");
  if (panel) {
    // `offset…` gives the last position of the panel. Its box moves during the animation.
    const left = panel.offsetLeft - x;
    const top = panel.offsetTop - y;
    const box = { left, top, right: left + panel.offsetWidth, bottom: top + panel.offsetHeight };
    const next =
      panel.offsetTop === 0 ? { ...free, left: box.right + side } : { ...free, bottom: height - box.top + SPACE };
    if (hasRoom(next, MIN_ROOM)) {
      free = next;
      covers.push(box);
    }
  }

  const isHidden = ({ x: tip, y: bottom }: Point) => {
    const left = tip - pinWidth / 2;
    const right = tip + pinWidth / 2;
    const top = bottom - pinHeight;
    return (
      left < 0 || top < 0 || right > width || bottom > height ||
      covers.some((box) => left < box.right && right > box.left && top < box.bottom && bottom > box.top)
    );
  };
  if (!positions.some((position) => isHidden(map.latLngToContainerPoint(position)))) return;

  // The calculation of `fitBounds`. It also tells where the pins will be.
  const fit = ({ left, top, right, bottom }: Sides) => {
    const bounds = latLngBounds(positions);
    const zoom = map.getBoundsZoom(bounds, false, point(left + right, top + bottom));
    const middle = map
      .project(bounds.getSouthWest(), zoom)
      .add(map.project(bounds.getNorthEast(), zoom))
      .add([right - left, bottom - top])
      .divideBy(2);
    const corner = middle.subtract([width / 2, height / 2]);
    return {
      center: map.unproject(middle, zoom),
      zoom,
      pins: positions.map((position) => map.project(position, zoom).subtract(corner)),
    };
  };
  let view = fit({ left: EDGE, top: EDGE, right: EDGE, bottom: EDGE });
  const hidden = view.pins.filter(isHidden).length;
  // On a very small map, the controls leave no free area, or it does not help. Then the first view stays.
  if (hidden > 0 && hasRoom(free, pinHeight)) {
    const next = fit(free);
    if (next.pins.filter(isHidden).length < hidden) view = next;
  }
  map.setView(
    view.center,
    view.zoom,
    matchMedia("(prefers-reduced-motion: reduce)").matches ? { animate: false } : undefined,
  );
}

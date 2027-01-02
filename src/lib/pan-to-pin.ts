import type { LatLngExpression, Map as LeafletMap } from "leaflet";

/** Width and height in pixels. */
export const PIN_SIZE: [number, number] = [25, 41];
/** The space around a pin in pixels. */
export const SPACE = 8;
/** A lower panel is not usable. On such a screen, the map has no free part for the pin. */
const MIN_PANEL_HEIGHT = 96;

/**
 * Moves the map when the panel or a map control covers the pin. The panel can be at the bottom or at the right.
 * A panel at the bottom that leaves no space for the pin becomes lower, and its content scrolls.
 * `offset…` gives the last position of the panel. Its box moves during the animation.
 */
export function panToPin(map: LeafletMap, position: LatLngExpression, panel: HTMLElement, animate = true) {
  // Leaflet sees only a change of the window, and large text also changes the size of the map
  map.invalidateSize({ animate: false });
  const container = map.getContainer();
  const bar = container.parentElement!.querySelector<HTMLElement>("[data-map-bar]")!;
  const zoom = container.querySelector<HTMLElement>(".leaflet-control-zoom")!;
  const [width, height] = PIN_SIZE;
  const side = width / 2 + SPACE;
  const barBottom = bar.offsetTop + bar.offsetHeight;
  const zoomBottom = zoom.offsetTop + zoom.offsetHeight;

  // The position is the tip of the pin. The usual area is below the bar and next to the zoom buttons.
  let left = zoom.offsetLeft + zoom.offsetWidth + side;
  let top = barBottom + height + SPACE;
  let right = side;
  let bottom = SPACE;

  panel.style.maxHeight = "";
  if (panel.offsetTop === 0) {
    right += innerWidth - panel.offsetLeft;
  } else {
    const edge = innerHeight - panel.offsetTop - panel.offsetHeight;
    const room = () => container.clientHeight - top - SPACE - edge;
    if (panel.offsetHeight > room() && zoomBottom < barBottom) {
      // Large text makes the bar high. Then the area is the column below the zoom buttons, at the left of the bar.
      left = side;
      top = zoomBottom + height + SPACE;
      right = container.clientWidth - bar.offsetLeft + side;
    }
    if (panel.offsetHeight > room()) panel.style.maxHeight = `${Math.max(room(), MIN_PANEL_HEIGHT)}px`;
    bottom += panel.offsetHeight + edge;
  }

  map.panInside(position, {
    paddingTopLeft: [left, top],
    paddingBottomRight: [right, bottom],
    ...((!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) && { animate: false }),
  });
}

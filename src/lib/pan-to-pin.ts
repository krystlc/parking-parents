import type { LatLngExpression, Map as LeafletMap } from "leaflet";

/** Width and height in pixels. */
export const PIN_SIZE: [number, number] = [25, 41];
const SPACE = 8;

/**
 * Moves the map when the panel or a map control covers the pin. The panel can be at the bottom or at the right.
 * `offset…` gives the last position of the panel. Its box moves during the animation.
 */
export function panToPin(map: LeafletMap, position: LatLngExpression, panel: HTMLElement) {
  const container = map.getContainer();
  const bar = container.parentElement!.querySelector<HTMLElement>("[data-map-bar]")!;
  const zoom = container.querySelector<HTMLElement>(".leaflet-control-zoom")!;
  const isAtRight = panel.offsetTop === 0;
  const [width, height] = PIN_SIZE;
  const side = width / 2 + SPACE;

  // The position is the tip of the pin. The map is at the right and the bottom edge of the window.
  map.panInside(position, {
    paddingTopLeft: [zoom.offsetLeft + zoom.offsetWidth + side, bar.offsetTop + bar.offsetHeight + height + SPACE],
    paddingBottomRight: [
      isAtRight ? innerWidth - panel.offsetLeft + side : side,
      isAtRight ? SPACE : innerHeight - panel.offsetTop + SPACE,
    ],
    ...(matchMedia("(prefers-reduced-motion: reduce)").matches && { animate: false }),
  });
}

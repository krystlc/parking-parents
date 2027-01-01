import { useSyncExternalStore } from "react";

// The breakpoint `lg` of Tailwind: from this width, the page has a rail
const wide = () => matchMedia("(min-width: 64rem)");

function subscribe(onChange: () => void) {
  const query = wide();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the page has a rail. Only for an island with `client:only`. */
export const useWide = () => useSyncExternalStore(subscribe, () => wide().matches);

import { useEffect, useRef, useState } from "react";

// The breakpoint `lg` of Tailwind: from this width, the page has a rail
const query = () => matchMedia("(min-width: 64rem)");

const controls = "input, select, button";
const nameOf = (control: HTMLElement) =>
  control.getAttribute("aria-label") ?? (control as HTMLInputElement).labels?.[0]?.textContent ?? control.textContent;

/**
 * True when the page has a rail. Only for an island with `client:only`.
 *
 * The filters have a different form in the rail and in the sheet, each in an element with `data-filters`. When the form
 * changes, the focus moves to the control with the same name, or to the first control.
 */
export function useWide() {
  const [wide, setWide] = useState(() => query().matches);
  const focused = useRef<{ control: HTMLElement; name: string }>(null);

  useEffect(() => {
    const list = query();
    const change = () => {
      // After the change, the control is not on the page, and has no focus and no label
      const control = document.activeElement as HTMLElement | null;
      focused.current = control?.closest("[data-filters]") ? { control, name: nameOf(control) } : null;
      setWide(list.matches);
    };
    list.addEventListener("change", change);
    return () => list.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    const old = focused.current;
    focused.current = null;
    // An open preview takes the focus itself
    if (!old || old.control.isConnected || document.querySelector("[role=dialog][data-state=open]:not([data-filters])")) return;
    const root = document.querySelector<HTMLElement>("[data-filters]")!;
    const all = root.matches(controls) ? [root] : [...root.querySelectorAll<HTMLElement>(controls)];
    const next = all.find((control) => nameOf(control) === old.name) ?? all[0]!;
    next.focus();
    if (old.control instanceof HTMLInputElement && old.control.type === "text" && nameOf(next) === old.name) {
      (next as HTMLInputElement).setSelectionRange(old.control.selectionStart, old.control.selectionEnd);
    }
  }, [wide]);

  return wide;
}

import { Accessibility, Search, ShieldCheck, X } from "lucide-react";
import { button } from "../../lib/classes.ts";
import { DEFAULT_FILTERS, type ParkFilters } from "../../lib/filters.ts";
import type { TerrainType } from "../../lib/terrain.ts";
import Panel from "./Panel.tsx";

const SURFACES: { label: string; value: TerrainType }[] = [
  { label: "Paved Paths (Stroller friendly)", value: "paved" },
  { label: "Rubber Flooring", value: "rubber" },
  { label: "Wood Chips", value: "woodchips" },
];

const FLAGS = [
  { label: "Fully Fenced-In", name: "f" },
  { label: "Shaded Play Area", name: "s" },
] as const;

const option = "flex items-center gap-2 text-sm font-medium";
const control = "size-4 accent-primary";
const heading = "font-semibold flex items-center gap-2";

interface Props {
  open: boolean;
  onClose: () => void;
  filters: ParkFilters;
  onChange: (filters: ParkFilters) => void;
}

export default function FilterPanel({ open, onClose, filters, onChange }: Props) {
  return (
    <Panel open={open} onClose={onClose} side="left" labelledBy="filter-title">
      <div className="p-4 sm:px-6 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 id="filter-title" className="text-2xl font-bold">
            Find Your Perfect Park
          </h2>
          <button type="button" aria-label="Close" className={button("plain", "icon")} onClick={onClose}>
            <X className="shrink-0 size-5" />
          </button>
        </div>
        <div className="relative">
          <Search className="absolute inset-y-0 start-2.5 my-auto size-5 text-dimmed" />
          <input
            type="text"
            aria-label="Search"
            placeholder="Search by park name or neighborhood..."
            className="w-full rounded-md ps-9 pe-2.5 py-1.5 text-sm text-highlighted placeholder:text-dimmed bg-default ring ring-inset ring-accented focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            value={filters.q}
            onChange={(event) => onChange({ ...filters, q: event.target.value })}
          />
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-4">
        <div className="space-y-2">
          <h3 className={heading}>
            <ShieldCheck className="size-[1em]" /> Safety & Essentials
          </h3>
          {FLAGS.map(({ label, name }) => (
            <label key={name} className={option}>
              <input
                type="checkbox"
                className={control}
                checked={filters[name]}
                onChange={(event) => onChange({ ...filters, [name]: event.target.checked })}
              />
              {label}
            </label>
          ))}
        </div>

        <div className="space-y-2">
          <h3 className={heading}>
            <Accessibility className="size-[1em]" /> Terrain & Access
          </h3>
          <fieldset className="space-y-1">
            <legend className="mb-1 text-sm font-medium">Surface Type</legend>
            {SURFACES.map(({ label, value }) => (
              <label key={value} className={option}>
                <input
                  type="radio"
                  name="surface"
                  className={control}
                  checked={filters.t === value}
                  onChange={() => onChange({ ...filters, t: value })}
                />
                {label}
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <div className="p-4 sm:px-6 flex justify-between items-center border-b border-default">
        <button type="button" className={button("softSecondary")} onClick={() => onChange(DEFAULT_FILTERS)}>
          Clear All Filters
        </button>
        <button type="button" className={button()} onClick={onClose}>
          Apply
        </button>
      </div>
    </Panel>
  );
}
